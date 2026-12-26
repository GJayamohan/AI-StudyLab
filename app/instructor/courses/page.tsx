"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { Card, Empty, Loader, PageHeader, useFetch } from "@/components/ui";

export default function InstructorCourses() {
  const state = useFetch("/api/instructor/courses");
  return (
    <>
      <PageHeader title="Courses & materials" sub="Courses assigned to you by the admin. Open one to manage topics and learning materials." />
      <Loader state={state}>
        {(d) =>
          d.courses.length === 0 ? (
            <Card><Empty title="No courses assigned yet" hint="Ask the admin to assign you to a course." /></Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {d.courses.map((c: any) => (
                <Link key={c.id} href={`/instructor/courses/${c.id}`} className="block rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-300">
                  <p className="text-xs font-semibold text-indigo-700">{c.code}</p>
                  <h2 className="mt-1 text-base font-semibold text-slate-900">{c.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">{c.description}</p>
                  <dl className="mt-4 grid grid-cols-4 gap-2 text-center">
                    {[["Students", c.students], ["Materials", c.materials], ["Questions", c.questions], ["Tests", c.assessments]].map(([k, v]) => (
                      <div key={k} className="rounded-lg bg-slate-50 py-2">
                        <dd className="text-base font-semibold tabular-nums text-slate-900">{v}</dd>
                        <dt className="text-[11px] text-slate-500">{k}</dt>
                      </div>
                    ))}
                  </dl>
                </Link>
              ))}
            </div>
          )
        }
      </Loader>
    </>
  );
}
