"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LockKeyhole, Eye, EyeOff } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function Login() {
  const [pending,setPending] = useState(false);
  const [error,setError] = useState("");
  const [visible,setVisible] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError("");
    const data = new FormData(event.currentTarget);
    try {
      const result = await authClient.signIn.email({ email: String(data.get("email")), password: String(data.get("password")) });
      if (result.error) { setError("Invalid email or password. Please try again."); return; }
      const check = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (check.status === 401) { await authClient.signOut(); setError("This account does not have dashboard access."); return; }
      if (!check.ok) throw new Error("Dashboard unavailable");
      window.location.assign("/admin");
    } catch (error) {
      const failure=error as { status?:number; error?:{code?:string} };
      setError(failure.status===401||failure.error?.code==="INVALID_EMAIL_OR_PASSWORD" ? "Invalid email or password. Please try again." : "Unable to sign in right now. Please try again shortly.");
    }
    finally { setPending(false); }
  }
  return <main className="login-page" dir="ltr"><Link className="login-back" href="/en"><ArrowLeft size={16}/> Back to portfolio</Link><div className="login-card"><Link href="/en" className="wordmark">AA<span>.</span></Link><div className="login-icon"><LockKeyhole size={23}/></div><p className="section-label">YOUR PRIVATE WORKSPACE</p><h1>Welcome back.</h1><p>Sign in to see who's connecting with your work.</p><form onSubmit={submit}><label>Email address<input name="email" type="email" required autoComplete="username" placeholder="Your admin email"/></label><label>Password<div className="password-input"><input name="password" type={visible ? "text" : "password"} required autoComplete="current-password" placeholder="Enter your password"/><button type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label><button className="button button-gold" disabled={pending}>{pending ? "Signing in…" : "Sign in to dashboard"}<ArrowUpRight size={17}/></button><p role="alert" className="login-error">{error}</p></form><span className="login-footnote">Protected with Neon Auth</span></div><span className="login-bottom">ABDULRAHMAN ABULAIL · ENGINEER & BUILDER</span></main>;
}
