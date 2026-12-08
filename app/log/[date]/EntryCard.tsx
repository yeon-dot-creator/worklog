"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { WorkEntry } from "@/lib/types";

type Fields = {
  project: string;
  done: string;
  metrics: string;
  learned: string;
  blockers: string;
  tomorrow: string;
  hours: string;
  tags: string;
};

type Status = "idle" | "dirty" | "saving" | "saved" | "error";

export default function EntryCard({
  entry,
  onDeleted,
}: {
  entry: WorkEntry;
  onDeleted: () => void;
}) {
  const supabase = useRef(createClient()).current;
  const [fields, setFields] = useState<Fields>({
    project: entry.project,
    done: entry.done,
    metrics: entry.metrics,
    learned: entry.learned,
    blockers: entry.blockers,
    tomorrow: entry.tomorrow,
    hours: entry.hours != null ? String(entry.hours) : "",
    tags: entry.tags.join(", "),
  });
  const [status, setStatus] = useState<Status>("idle");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const first = useRef(true);

  async function save(current: Fields) {
    setStatus("saving");
    const hours = current.hours.trim() === "" ? null : Number(current.hours);
    const { error } = await supabase
      .from("work_entries")
      .update({
        project: current.project.trim(),
        done: current.done,
        metrics: current.metrics,
        learned: current.learned,
        blockers: current.blockers,
        tomorrow: current.tomorrow,
        hours: hours != null && !isNaN(hours) ? hours : null,
        tags: current.tags.split(",").map((t) => t.trim()).filter(Boolean),
      })
      .eq("id", entry.id);
    if (error) {
      setStatus("error");
      setMessage(error.message);
    } else {
      setStatus("saved");
      setSavedAt(new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }));
    }
  }

  // 입력을 멈추고 1.5초 뒤 자동 저장
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setStatus("dirty");
    const t = setTimeout(() => save(fields), 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields]);

  function set<K extends keyof Fields>(key: K) {
    return (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) =>
      setFields((f) => ({ ...f, [key]: e.target.value }));
  }

  async function remove() {
    const { error } = await supabase.from("work_entries").delete().eq("id", entry.id);
    if (error) {
      setStatus("error");
      setMessage(error.message);
    } else onDeleted();
  }

  const statusText = {
    idle: entry.source === "claude" ? "🤖 Claude가 정리한 기록" : "",
    dirty: "입력 중…",
    saving: "저장 중…",
    saved: `자동 저장됨 ${savedAt ?? ""}`,
    error: `저장 실패: ${message}`,
  }[status];

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <input
          type="text"
          value={fields.project}
          onChange={set("project")}
          placeholder="프로젝트 이름"
          style={{ flex: 1, fontWeight: 600 }}
        />
        <span className="status">{statusText}</span>
      </div>

      <label>오늘 한 일 / 주요 업무</label>
      <textarea value={fields.done} onChange={set("done")} placeholder="- 회의록 정리&#10;- 데이터 전처리" />

      <label>주요 수치</label>
      <textarea value={fields.metrics} onChange={set("metrics")} placeholder="- 리포트 3건 작성&#10;- 응답률 42% → 51%" style={{ minHeight: 70 }} />

      <label>배운 점</label>
      <textarea value={fields.learned} onChange={set("learned")} style={{ minHeight: 70 }} />

      <label>어려웠던 점 / 질문할 것</label>
      <textarea value={fields.blockers} onChange={set("blockers")} style={{ minHeight: 70 }} />

      <label>내일 할 일</label>
      <textarea value={fields.tomorrow} onChange={set("tomorrow")} style={{ minHeight: 70 }} />

      <div className="row" style={{ marginTop: 4 }}>
        <div style={{ flex: "0 0 120px" }}>
          <label>근무 시간</label>
          <input type="number" step="0.5" min="0" max="24" value={fields.hours} onChange={set("hours")} />
        </div>
        <div style={{ flex: 1 }}>
          <label>태그 (쉼표로 구분)</label>
          <input type="text" value={fields.tags} onChange={set("tags")} placeholder="회의, 분석, 문서" />
        </div>
      </div>

      <div className="row" style={{ marginTop: 16, justifyContent: "space-between" }}>
        <button className="btn" onClick={() => save(fields)} disabled={status === "saving"}>
          지금 저장
        </button>
        <button className="btn" onClick={remove}>이 기록 삭제</button>
      </div>
    </div>
  );
}
