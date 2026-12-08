"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <div style={{ maxWidth: 380, margin: "80px auto" }}>
      <h1 style={{ fontSize: "1.4rem" }}>📒 인턴 업무일지</h1>
      {sent ? (
        <p>{email} 로 로그인 링크를 보냈어요. 메일함을 확인해 주세요.</p>
      ) : (
        <form onSubmit={submit}>
          <label htmlFor="email">이메일</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn primary" type="submit" style={{ marginTop: 12, width: "100%" }}>
            로그인 링크 받기
          </button>
          {error && <p className="muted">{error}</p>}
        </form>
      )}
    </div>
  );
}
