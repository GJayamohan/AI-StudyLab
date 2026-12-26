"use client";
import { useState } from "react";
import { api, Button, ErrorBox, Field, Input } from "@/components/ui";
import { Logo } from "@/components/Shell";

// Fictional demo accounts created by the seed script (see README).
const DEMO = [
  { role: "Admin", email: "admin@studylab.test", password: "Admin@123" },
  { role: "Instructor", email: "instructor@studylab.test", password: "Instructor@123" },
  { role: "Student", email: "student@studylab.test", password: "Student@123" },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function login(e: string, p: string) {
    setBusy(true);
    setError("");
    try {
      const { user } = await api("/api/auth/login", { json: { email: e, password: p } });
      window.location.href = `/${user.role}`; // full reload so the proxy sees the new cookie
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center text-lg"><Logo /></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
          <h1 className="text-xl font-semibold text-slate-900">Log in</h1>
          <p className="mt-1 text-sm text-slate-500">Student Learning and Performance Analytics Platform</p>
          <form
            className="mt-5 space-y-4"
            onSubmit={(ev) => {
              ev.preventDefault();
              login(email, password);
            }}
          >
            <Field label="Email">
              <Input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </Field>
            <Field label="Password">
              <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            <ErrorBox message={error} />
            <Button type="submit" disabled={busy} className="w-full">{busy ? "Logging in..." : "Log in"}</Button>
          </form>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-900">Demo accounts</p>
          <p className="mt-0.5 text-xs text-slate-500">Fictional test users. Click one to log in.</p>
          <div className="mt-3 space-y-2">
            {DEMO.map((d) => (
              <button
                key={d.role}
                disabled={busy}
                onClick={() => login(d.email, d.password)}
                className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-left hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-50"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-900">{d.role}</span>
                  <span className="block truncate font-mono text-xs text-slate-500">{d.email} / {d.password}</span>
                </span>
                <span className="text-xs font-medium text-indigo-700">Log in</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
