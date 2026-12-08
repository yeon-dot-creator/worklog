"use client";

import Link from "next/link";
import { useState } from "react";
import { todayKST } from "@/lib/date";

function shift(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function SummaryPage() {
  const today = todayKST();
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function preset(days: number) {
    setFrom(shift(today, -(days - 1)));
    setTo(today);
  }

  async function run() {
    setLoading(true);
    setError("");
    setSummary("");
    const res = await fetch("/api/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, to }),
    });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) setError(json.error ?? "요약에 실패했어요.");
    else setSummary(json.summary);
  }

  return (
    <>
      <header className="top">
        <h1><Link href="/">← 목록</Link></h1>
        <strong>기간 요약</strong>
      </header>

      <div className="card">
        <div className="row">
          <button className="btn" onClick={() => preset(1)}>오늘</button>
          <button className="btn" onClick={() => preset(7)}>최근 7일</button>
          <button className="btn" onClick={() => preset(30)}>최근 30일</button>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <span>~</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          <button className="btn primary" onClick={run} disabled={loading}>
            {loading ? "요약 중…" : "주요 내용 뽑기"}
          </button>
        </div>
      </div>

      {error && <p className="muted">{error}</p>}
      {summary && (
        <div className="card">
          <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", margin: 0 }}>{summary}</pre>
          <button className="btn" style={{ marginTop: 12 }} onClick={() => navigator.clipboard.writeText(summary)}>
            복사
          </button>
        </div>
      )}
    </>
  );
}
