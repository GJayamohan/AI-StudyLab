"use client";
// App frame shared by all three roles: sidebar navigation, top bar, logout.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { api } from "./ui";

type Role = "admin" | "instructor" | "student";

const NAV: Record<Role, { href: string; label: string }[]> = {
  admin: [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/courses", label: "Courses" },
  ],
  instructor: [
    { href: "/instructor", label: "Dashboard" },
    { href: "/instructor/courses", label: "Courses & materials" },
    { href: "/instructor/questions", label: "Question bank & AI" },
    { href: "/instructor/assessments", label: "Assessments" },
    { href: "/instructor/reports", label: "Reports" },
  ],
  student: [
    { href: "/student", label: "Dashboard" },
    { href: "/student/courses", label: "My courses" },
    { href: "/student/performance", label: "Performance" },
    { href: "/student/recommendations", label: "Recommendations" },
  ],
};

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-semibold text-slate-900">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13" /><path d="M9 8h6M9 12h4" /></svg>
      </span>
      AI StudyLab
    </span>
  );
}

export default function Shell({ role, children }: { role: Role; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    api("/api/auth/me").then((d) => setUser(d.user)).catch(() => {});
  }, []);
  useEffect(() => setOpen(false), [pathname]); // close the mobile menu after navigating

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    window.location.href = "/login";
  }

  const isActive = (href: string) => (href === `/${role}` ? pathname === href : pathname.startsWith(href));

  const nav = (
    <nav className="flex flex-col gap-0.5 p-3">
      {NAV[role].map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={
            "rounded-lg px-3 py-2 text-sm font-medium " +
            (isActive(item.href) ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")
          }
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* sidebar (desktop) */}
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="border-b border-slate-100 px-5 py-4"><Logo /></div>
        {nav}
        <div className="mt-auto border-t border-slate-100 p-4">
          <p className="truncate text-sm font-medium text-slate-900">{user?.name ?? " "}</p>
          <p className="truncate text-xs capitalize text-slate-500">{role}</p>
          <button onClick={logout} className="mt-2 text-sm font-medium text-indigo-700 hover:underline">Log out</button>
        </div>
      </aside>

      {/* top bar (mobile) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <Logo />
        <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </header>
      {open && (
        <div className="sticky top-[53px] z-20 border-b border-slate-200 bg-white shadow-sm lg:hidden">
          {nav}
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
            <span className="truncate text-sm text-slate-700">{user?.name} <span className="capitalize text-slate-400">({role})</span></span>
            <button onClick={logout} className="text-sm font-medium text-indigo-700">Log out</button>
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
