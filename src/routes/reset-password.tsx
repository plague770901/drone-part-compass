import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "비밀번호 재설정 — EDC 드론 부품 관리" },
      { name: "description", content: "EDC 드론 부품 관리 계정의 새 비밀번호를 설정합니다." },
      { property: "og:title", content: "EDC 계정 비밀번호 재설정" },
      { property: "og:description", content: "드론 부품 공동 관리 계정의 비밀번호를 안전하게 다시 설정합니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery") setReady(true);
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setMessage("");
    if (password !== confirmation) { setMessage("두 비밀번호가 서로 다릅니다."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { setMessage("비밀번호를 변경하지 못했습니다. 재설정 메일을 다시 요청해 주세요."); return; }
    setMessage("비밀번호를 변경했습니다. 이제 새 비밀번호로 이용할 수 있습니다.");
    await navigate({ to: "/admin" });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-6">
        <h1 className="text-2xl font-bold text-foreground">새 비밀번호 설정</h1>
        {!ready ? (
          <div className="mt-4">
            <p className="text-sm text-muted-foreground">재설정 링크를 확인하고 있습니다. 링크가 만료됐다면 로그인 화면에서 다시 요청해 주세요.</p>
            <Link to="/auth" className="mt-4 inline-block text-sm text-primary underline">로그인 화면으로 이동</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-3">
            <label className="block text-sm font-medium text-foreground">새 비밀번호
              <input required minLength={6} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5" />
            </label>
            <label className="block text-sm font-medium text-foreground">새 비밀번호 확인
              <input required minLength={6} type="password" autoComplete="new-password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5" />
            </label>
            {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
            <Button disabled={busy} className="h-11 w-full">{busy ? "변경 중…" : "비밀번호 변경"}</Button>
          </form>
        )}
      </section>
    </main>
  );
}
