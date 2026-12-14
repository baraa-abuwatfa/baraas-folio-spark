import {useLanguage} from "@/components/portfolio-language";
import {bi} from "@/lib/portfolio-data";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin Sign In | Baraa" },
      { name: "description", content: "Administrator sign-in for Baraa’s portfolio." },
      { property: "og:title", content: "Admin Sign In | Baraa" },
      { property: "og:description", content: "Administrator sign-in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const {t,language}=useLanguage();
  const w=(en:string,ar:string)=>t(bi(en,ar));
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setMessage(w("Sign-in failed. Check your email and password.","فشل تسجيل الدخول. تحقق من البريد وكلمة المرور."));
      navigate({ to: "/admin" });
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth` },
      });
      setBusy(false);
      if (error) return setMessage(w("Account creation failed. Please retry.","تعذر إنشاء الحساب. حاول مجددًا."));
      setMessage(w("Check your email to confirm your account, then sign in.","راجع بريدك لتأكيد الحساب ثم سجل الدخول."));
    }
  }
  return (
    <section className="section reveal" dir={language==='ar'?'rtl':'ltr'}>
      <div className="container max-w-md">
        <span className="section-kicker">{w("PRIVATE AREA","منطقة خاصة")}</span>
        <h1 className="page-title">{mode === "signin" ? w("Admin sign in","دخول المسؤول") : w("Create admin account","إنشاء حساب المسؤول")}</h1>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">{w("Email","البريد الإلكتروني")}</Label>
            <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">{w("Password","كلمة المرور")}</Label>
            <Input id="password" type="password" minLength={8} required autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {message && <p role="status" className="text-sm">{message}</p>}
          <Button type="submit" disabled={busy}>
            {busy ? w("Please wait…","يرجى الانتظار…") : mode === "signin" ? w("Sign in","تسجيل الدخول") : w("Create account","إنشاء حساب")}
          </Button>
          <Button variant="ghost" type="button" className="text-link justify-self-start" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
            {mode === "signin" ? w("First time? Create the admin account","أول مرة؟ أنشئ حساب المسؤول") : w("Already have an account? Sign in","لديك حساب؟ سجل الدخول")}
          </Button>
        </form>
      </div>
    </section>
  );
}
