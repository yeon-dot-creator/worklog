import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isValidDate } from "@/lib/date";
import { ENTRY_COLUMNS, type WorkEntry } from "@/lib/types";

export const maxDuration = 60;

const SYSTEM = `당신은 인턴의 업무일지를 정리하는 도우미입니다.
주어진 기간의 업무 기록만 근거로, 한국어로 다음 형식의 마크다운 요약을 작성하세요.

## 핵심 성과
## 주요 수치
## 프로젝트별 진행
## 배운 점
## 남은 과제 / 질문

- 주요 수치는 기록에 있는 숫자를 그대로 옮기고, 없는 숫자를 만들지 마세요.
- 기록에 없는 내용은 추측하지 마세요. 해당 항목에 쓸 내용이 없으면 "기록 없음"이라고 쓰세요.
- 간결한 불릿으로 쓰고, 날짜가 중요하면 (12/8)처럼 붙이세요.`;

function formatEntries(entries: WorkEntry[]): string {
  return entries
    .map((e) =>
      [
        `### ${e.log_date} · ${e.project || "일반"}`,
        e.done && `오늘 한 일:\n${e.done}`,
        e.metrics && `주요 수치:\n${e.metrics}`,
        e.learned && `배운 점:\n${e.learned}`,
        e.blockers && `어려웠던 점:\n${e.blockers}`,
        e.tomorrow && `내일 할 일:\n${e.tomorrow}`,
        e.hours != null && `근무 시간: ${e.hours}`,
      ]
        .filter(Boolean)
        .join("\n")
    )
    .join("\n\n");
}

export async function POST(request: Request) {
  const { from, to } = (await request.json()) as { from?: string; to?: string };
  if (!from || !to || !isValidDate(from) || !isValidDate(to) || from > to) {
    return NextResponse.json({ error: "기간을 올바르게 선택해 주세요." }, { status: 400 });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "AI 요약을 쓰려면 Vercel 환경변수에 ANTHROPIC_API_KEY를 등록해 주세요." },
      { status: 501 }
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "로그인이 필요해요." }, { status: 401 });

  const { data, error } = await supabase
    .from("work_entries")
    .select(ENTRY_COLUMNS)
    .gte("log_date", from)
    .lte("log_date", to)
    .order("log_date", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const entries = (data ?? []) as WorkEntry[];
  if (entries.length === 0) {
    return NextResponse.json({ summary: "이 기간에는 기록이 없어요." });
  }

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `기간: ${from} ~ ${to}\n\n<기록>\n${formatEntries(entries)}\n</기록>`,
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      return NextResponse.json({ error: "요약을 만들지 못했어요. 다시 시도해 주세요." }, { status: 502 });
    }
    const summary = response.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();
    return NextResponse.json({ summary, count: entries.length });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ error: "요청이 많아요. 잠시 후 다시 시도해 주세요." }, { status: 429 });
    }
    if (err instanceof Anthropic.APIError) {
      return NextResponse.json({ error: `AI 요청 실패: ${err.message}` }, { status: 502 });
    }
    throw err;
  }
}
