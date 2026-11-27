import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "직원 로그인 — EDC 드론 부품 관리" },
      { name: "description", content: "주식회사 이디씨 직원 전용 드론 부품 재고·사진 공동 관리 로그인" },
      { property: "og:title", content: "EDC 드론 부품 관리 직원 로그인" },
      { property: "og:description", content: "여러 기기에서 재고와 부품 사진을 함께 관리하는 직원 전용 로그인" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function GoogleLogo() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
    </svg>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setMessage("비밀번호 재설정 메일을 보냈습니다. 메일함을 확인해 주세요.");
      } else if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email, password,
          options: { data: { display_name: displayName.trim() }, emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw signUpError;
        if (data.session) await navigate({ to: "/admin" });
        else setMessage("가입 확인 메일을 보냈습니다. 메일의 확인 링크를 누른 뒤 로그인해 주세요.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        await navigate({ to: "/admin" });
      }
    } catch {
      setError(mode === "login"
        ? "로그인하지 못했습니다. 이메일·비밀번호와 메일 확인 여부를 점검해 주세요."
        : "요청을 처리하지 못했습니다. 입력 내용을 확인하고 다시 시도해 주세요.");
    } finally { setBusy(false); }
  };

  const socialLogin = async (provider: "google" | "lovable") => {
    setBusy(true); setError("");
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) {
      setError("간편 로그인을 시작하지 못했습니다. 다시 시도해 주세요.");
      setBusy(false);
      return;
    }
    if (!result.redirected) await navigate({ to: "/admin" });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-sm">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">EDC Inventory</p>
        <h1 className="mt-2 text-2xl font-bold text-foreground">드론 부품 공동 관리</h1>
        <p className="mt-2 text-sm text-muted-foreground">로그인하면 여러 기기에서 같은 재고 수량과 사진을 확인하고 수정할 수 있습니다.</p>

        <div className="mt-6 grid grid-cols-2 rounded-lg bg-secondary p-1">
          <button type="button" onClick={() => { setMode("login"); setError(""); setMessage(""); }}
            className={`rounded-md py-2 text-sm ${mode === "login" ? "bg-card font-semibold text-foreground" : "text-muted-foreground"}`}>로그인</button>
          <button type="button" onClick={() => { setMode("signup"); setError(""); setMessage(""); }}
            className={`rounded-md py-2 text-sm ${mode === "signup" ? "bg-card font-semibold text-foreground" : "text-muted-foreground"}`}>직원 가입</button>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-3">
          {mode === "signup" && (
            <label className="block text-sm font-medium text-foreground">직원 이름
              <input required maxLength={80} value={displayName} onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 font-normal" placeholder="예: 박인희" />
            </label>
          )}
          <label className="block text-sm font-medium text-foreground">이메일
            <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 font-normal" placeholder="name@company.com" />
          </label>
          {mode !== "forgot" && (
            <label className="block text-sm font-medium text-foreground">비밀번호
              <input required minLength={6} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password} onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 font-normal" placeholder="6자 이상" />
            </label>
          )}
          {error && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          {message && <p role="status" className="rounded-md bg-secondary p-3 text-sm text-secondary-foreground">{message}</p>}
          <Button type="submit" disabled={busy} className="h-11 w-full">
            {busy ? "처리 중…" : mode === "login" ? "로그인" : mode === "signup" ? "직원 가입" : "재설정 메일 보내기"}
          </Button>
        </form>

        {mode === "login" && <button type="button" onClick={() => { setMode("forgot"); setError(""); setMessage(""); }}
          className="mt-3 w-full text-center text-sm text-muted-foreground underline">비밀번호를 잊으셨나요?</button>}
        {mode === "forgot" && <button type="button" onClick={() => setMode("login")} className="mt-3 w-full text-center text-sm text-muted-foreground underline">로그인으로 돌아가기</button>}

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />또는<span className="h-px flex-1 bg-border" /></div>
        <div className="space-y-2">
          <Button type="button" variant="outline" disabled={busy} onClick={() => socialLogin("google")}
            className="h-11 w-full border" style={{ backgroundColor: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F" }}>
            <GoogleLogo />Google로 계속하기
          </Button>
          <Button type="button" variant="outline" disabled={busy} onClick={() => socialLogin("lovable")} className="h-11 w-full">
            <LovableMark className="h-[18px] w-[18px]" />Lovable로 계속하기
          </Button>
        </div>
        <p className="mt-5 text-xs leading-5 text-muted-foreground">첫 가입자는 관리자로 등록됩니다. 이후 가입자는 일반 사용자로 등록되며, 관리자가 권한을 변경할 수 있습니다.</p>
      </section>
    </main>
  );
}
