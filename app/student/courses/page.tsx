"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { useState } from "react";
import { Card, Empty, Input, Loader, PageHeader, useDebounced, useFetch } from "@/components/ui";

export default function StudentCourses() {
  const [q, setQ] = useState("");
  const search = useDebounced(q);
  const state = useFetch(`/api/student/courses?q=${encodeURIComponent(search)}`);
  return (
    <>
      <PageHeader title="My courses" sub="Courses you are enrolled in." />
      <Input className="mb-4 max-w-md" placeholder="Search your courses" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search courses" />
      <Loader state={state}>
        {(d) =>
          d.courses.length === 0 ? (
            <Card><Empty title="No courses found" hint="You only see courses the admin has enrolled you in." /></Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {d.courses.map((c: any) => (
                <Link key={c.id} href={`/student/courses/${c.id}`} className="block rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-300">
                  <p className="text-xs font-semibold text-indigo-700">{c.code}</p>
                  <h2 className="mt-1 text-base font-semibold text-slate-900">{c.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">{c.description}</p>
                  <p className="mt-4 text-xs text-slate-500">{c.instructor ?? "No instructor"} · {c.materials} materials · {c.assessments} assessments</p>
                </Link>
              ))}
            </div>
          )
        }
      </Loader>
    </>
  );
}
