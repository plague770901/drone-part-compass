import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteShell } from "@/components/site/SiteShell";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "로그인·회원가입 | 이디씨드론몰" }, { name: "description", content: "이디씨드론몰 회원 로그인과 회원가입" }, { property: "og:title", content: "로그인·회원가입 | 이디씨드론몰" }, { property: "og:description", content: "이디씨드론몰 고객 계정 로그인과 이메일 회원가입" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email: f.email, password: f.password,
        options: { emailRedirectTo: window.location.origin, data: { display_name: f.name.trim(), account_type: "customer" } } });
      setBusy(false);
      if (error) { toast.error(error.message.includes("registered") ? "이미 가입된 이메일입니다." : "회원가입에 실패했습니다. 비밀번호는 6자 이상이어야 합니다."); return; }
      if (data.session) { toast.success("회원가입이 완료되었습니다."); navigate({ to: "/" }); } else setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: f.email, password: f.password });
      setBusy(false);
      if (error) { toast.error("이메일 또는 비밀번호가 맞지 않습니다."); return; }
      toast.success("로그인되었습니다."); navigate({ to: "/" });
    }
  };

  return (
    <SiteShell>
      <div className="mx-auto max-w-sm px-4 py-14">
        <h1 className="text-center text-2xl font-black">이디씨<span className="text-mall">드론몰</span></h1>
        <div className="mt-6 grid grid-cols-2 border-b border-border">
          {(["login", "signup"] as const).map((m) => (
            <button key={m} onClick={() => { setMode(m); setSent(false); }} className={`pb-2 text-sm font-medium ${mode === m ? "border-b-2 border-mall text-mall" : "text-muted-foreground"}`}>{m === "login" ? "로그인" : "회원가입"}</button>
          ))}
        </div>
        {sent ? (
          <p className="mt-8 rounded-md bg-muted p-4 text-center text-sm">가입 확인 메일을 보냈습니다. 메일의 링크를 누르면 가입이 완료됩니다.</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            {mode === "signup" && <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="이름" className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm" />}
            <input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="이메일" className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm" />
            <input required type="password" minLength={6} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder="비밀번호 (6자 이상)" className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm" />
            <button disabled={busy} className="w-full rounded-md bg-mall py-3 font-bold text-mall-foreground disabled:opacity-50">{busy ? "처리 중…" : mode === "login" ? "이메일로 로그인" : "이메일로 회원가입"}</button>
          </form>
        )}
        <p className="mt-6 text-center text-xs text-muted-foreground">카카오·네이버 로그인은 준비 중입니다.</p>
      </div>
    </SiteShell>
  );
}
