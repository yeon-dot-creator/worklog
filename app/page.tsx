import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { todayKST, formatKoreanDate } from "@/lib/date";
import { ENTRY_COLUMNS, type WorkEntry } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = await createClient();
  const today = todayKST();

  let query = supabase
    .from("work_entries")
    .select(ENTRY_COLUMNS)
    .order("log_date", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(300);

  if (q && q.trim()) {
    const term = `%${q.trim().replace(/[%_,()]/g, " ")}%`;
    query = query.or(
      ["project", "done", "metrics", "learned", "blockers", "tomorrow"]
        .map((c) => `${c}.ilike.${term}`)
        .join(",")
    );
  }

  const { data, error } = await query;
  const entries = (data ?? []) as WorkEntry[];

  // 날짜별로 묶기
  const byDate = new Map<string, WorkEntry[]>();
  for (const e of entries) {
    if (!byDate.has(e.log_date)) byDate.set(e.log_date, []);
    byDate.get(e.log_date)!.push(e);
  }
  const wroteToday = byDate.has(today);

  return (
    <>
      <header className="top">
        <h1><Link href="/">📒 인턴 업무일지</Link></h1>
        <div className="row">
          <Link className="btn" href="/summary">기간 요약</Link>
          <form action="/auth/signout" method="post">
            <button className="btn" type="submit">로그아웃</button>
          </form>
        </div>
      </header>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <strong>{formatKoreanDate(today)}</strong>
            <div className="muted">
              {wroteToday ? `오늘 기록 ${byDate.get(today)!.length}건 ✅` : "아직 오늘 기록이 없어요"}
            </div>
          </div>
          <Link className="btn primary" href={`/log/${today}`}>
            {wroteToday ? "오늘 일지 보기" : "오늘 일지 쓰기"}
          </Link>
        </div>
      </div>

      <form className="row" style={{ margin: "20px 0" }}>
        <input type="search" name="q" defaultValue={q ?? ""} placeholder="기록 검색 (예: 회의, SQL, 프로젝트명)" style={{ flex: 1 }} />
        <button className="btn" type="submit">검색</button>
      </form>

      {error && <p className="muted">불러오기 실패: {error.message}</p>}
      {!error && entries.length === 0 && <p className="muted">아직 기록이 없어요.</p>}

      {[...byDate.entries()].map(([date, list]) => (
        <Link key={date} href={`/log/${date}`} style={{ color: "inherit", textDecoration: "none" }}>
          <div className="card">
            <h3>{formatKoreanDate(date)}</h3>
            {list.map((e) => (
              <div key={e.id} style={{ marginTop: 8 }}>
                <span className="tag">{e.project || "일반"}</span>
                {e.source === "claude" && <span className="tag">🤖 Claude</span>}
                {e.metrics && <div className="muted">📊 {e.metrics.split("\n")[0]}</div>}
                <p className="preview">{e.done || <span className="muted">(내용 없음)</span>}</p>
              </div>
            ))}
          </div>
        </Link>
      ))}
    </>
  );
}
