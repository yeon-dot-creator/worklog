"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ENTRY_COLUMNS, type WorkEntry } from "@/lib/types";
import EntryCard from "./EntryCard";

export default function DayEntries({ date, initial }: { date: string; initial: WorkEntry[] }) {
  const supabase = useRef(createClient()).current;
  const [entries, setEntries] = useState<WorkEntry[]>(initial);
  const [project, setProject] = useState("");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  async function add() {
    setAdding(true);
    setError("");
    const name = project.trim();

    // 같은 프로젝트의 직전 기록에 적은 '내일 할 일'을 '오늘 한 일' 초안으로 가져옵니다.
    const { data: prev } = await supabase
      .from("work_entries")
      .select("tomorrow")
      .eq("project", name)
      .lt("log_date", date)
      .order("log_date", { ascending: false })
      .limit(1)
      .maybeSingle<{ tomorrow: string }>();

    const { data, error } = await supabase
      .from("work_entries")
      .insert({ log_date: date, project: name, done: prev?.tomorrow ?? "" })
      .select(ENTRY_COLUMNS)
      .single<WorkEntry>();

    setAdding(false);
    if (error) return setError(error.message);
    setEntries((list) => [...list, data]);
    setProject("");
  }

  return (
    <div>
      {entries.length === 0 && (
        <p className="muted">이 날의 기록이 없어요. 아래에서 프로젝트 이름을 적고 기록을 추가하세요.</p>
      )}

      {entries.map((e) => (
        <EntryCard
          key={e.id}
          entry={e}
          onDeleted={() => setEntries((list) => list.filter((x) => x.id !== e.id))}
        />
      ))}

      <div className="card">
        <div className="row">
          <input
            type="text"
            value={project}
            onChange={(e) => setProject(e.target.value)}
            placeholder="프로젝트 이름 (비워두면 '일반')"
            style={{ flex: 1 }}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <button className="btn primary" onClick={add} disabled={adding}>
            + 기록 추가
          </button>
        </div>
        {error && <p className="muted">추가 실패: {error}</p>}
      </div>
    </div>
  );
}
