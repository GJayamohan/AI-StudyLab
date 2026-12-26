"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// List of assessments for a student, with the right action for each state.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, Badge, Button, Empty, ErrorBox, Modal, Percent } from "./ui";

export default function AssessmentList({ items, showCourse = true }: { items: any[]; showCourse?: boolean }) {
  const router = useRouter();
  const [starting, setStarting] = useState<any>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function start() {
    setBusy(true);
    setError("");
    try {
      const r = await api(`/api/student/assessments/${starting.id}/start`, { method: "POST" });
      router.push(`/student/attempt/${r.attemptId}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  if (items.length === 0) return <Empty title="No assessments yet" hint="Published assessments for your courses will appear here." />;
  return (
    <>
      <ul className="divide-y divide-slate-100">
        {items.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900">{a.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {showCourse && `${a.courseCode} · `}{a.questions} questions · {a.durationMinutes} min · pass mark {a.passPercent}%
              </p>
            </div>
            <div className="flex items-center gap-2">
              {a.attemptStatus === "submitted" ? (
                <>
                  {a.resultsReleased ? (
                    <>
                      <Percent value={a.percent} />
                      {a.passed ? <Badge color="green">Pass</Badge> : <Badge color="red">Fail</Badge>}
                    </>
                  ) : (
                    <Badge color="amber">Submitted · results pending</Badge>
                  )}
                  <Link href={`/student/results/${a.attemptId}`}><Button size="sm" variant="secondary">{a.resultsReleased ? "View result" : "Details"}</Button></Link>
                </>
              ) : a.attemptStatus === "in_progress" ? (
                <>
                  <Badge color="amber">In progress</Badge>
                  <Link href={`/student/attempt/${a.attemptId}`}><Button size="sm">Resume</Button></Link>
                </>
              ) : a.assessmentStatus === "closed" ? (
                <Badge>Closed</Badge>
              ) : (
                <Button size="sm" onClick={() => { setError(""); setStarting(a); }}>Start</Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {starting && (
        <Modal title={`Start "${starting.title}"?`} onClose={() => setStarting(null)}>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
            <li>{starting.questions} multiple-choice questions, {starting.durationMinutes} minutes.</li>
            <li>You need {starting.passPercent}% to pass.</li>
            <li>The timer starts now and keeps running even if you refresh or close the page.</li>
            <li>Your answers are saved as you go. When time runs out the test is submitted automatically.</li>
            <li>You can submit only once.</li>
          </ul>
          <div className="mt-4"><ErrorBox message={error} /></div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setStarting(null)}>Not now</Button>
            <Button onClick={start} disabled={busy}>{busy ? "Starting..." : "Start assessment"}</Button>
          </div>
        </Modal>
      )}
    </>
  );
}
