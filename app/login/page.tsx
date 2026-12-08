"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const MESSAGES: Record<string, string> = {
  "Invalid login credentials": "이메일 또는 비밀번호가 맞지 않아요.",
  "Email not confirmed": "이메일 인증이 아직 안 됐어요. 메일함을 확인해 주세요.",
  "Signups not allowed for this instance": "새 가입이 막혀 있어요.",
  "User already registered": "이미 가입된 이메일이에요. 로그인해 주세요.",
};

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    const supabase = createClient();

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) return setError(MESSAGES[error.message] ?? error.message);
      router.push("/");
      router.refresh();
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setLoading(false);
    if (error) return setError(MESSAGES[error.message] ?? error.message);
    if (data.session) {
      router.push("/");
      router.refresh();
    } else {
      setInfo("가입했어요. 인증 메일이 왔다면 링크를 누른 뒤 로그인해 주세요.");
      setMode("login");
    }
  }

  return (
    <div style={{ maxWidth: 380, margin: "80px auto" }}>
      <h1 style={{ fontSize: "1.4rem" }}>📒 인턴 업무일지</h1>
      <form onSubmit={submit}>
        <label htmlFor="email">이메일</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">비밀번호</label>
        <input
          id="password"
          type="password"
          required
          minLength={6}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="btn primary" type="submit" disabled={loading} style={{ marginTop: 16, width: "100%" }}>
          {loading ? "잠시만요…" : mode === "login" ? "로그인" : "계정 만들기"}
        </button>
      </form>
      {error && <p className="muted">{error}</p>}
      {info && <p className="muted">{info}</p>}
      <p className="muted" style={{ marginTop: 16 }}>
        {mode === "login" ? (
          <>처음이신가요? <a href="#" onClick={(e) => { e.preventDefault(); setMode("signup"); }}>계정 만들기</a></>
        ) : (
          <>이미 계정이 있나요? <a href="#" onClick={(e) => { e.preventDefault(); setMode("login"); }}>로그인</a></>
        )}
      </p>
    </div>
  );
}
