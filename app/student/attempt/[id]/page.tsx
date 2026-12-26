"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
// The test screen.
// - The deadline comes from the server (fixed when the attempt started), so a
//   page refresh reloads the same deadline and the countdown simply continues.
// - Every answer is saved to the server as soon as it is picked.
// - When the countdown reaches zero the attempt is submitted automatically.
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, Button, Card, ErrorBox, Modal, Spinner } from "@/components/ui";

function formatTime(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export default function AttemptPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [remaining, setRemaining] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(0); // number of answer saves in flight
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submitted = useRef(false); // guards against double submit in this tab
  const deadline = useRef(0); // deadline expressed in THIS browser's clock

  useEffect(() => {
    api(`/api/student/attempts/${id}`)
      .then((d) => {
        if (d.status === "submitted") {
          router.replace(`/student/results/${id}`);
          return;
        }
        // correct for a wrong local clock: use the server's "now" as reference
        const offset = new Date(d.serverNow).getTime() - Date.now();
        deadline.current = new Date(d.deadlineAt).getTime() - offset;
        setData(d);
        setAnswers(d.answers);
        setRemaining(deadline.current - Date.now());
      })
      .catch((e) => setError(e.message));
  }, [id, router]);

  const submit = useCallback(async () => {
    if (submitted.current) return;
    submitted.current = true;
    setSubmitting(true);
    try {
      await api(`/api/student/attempts/${id}/submit`, { method: "POST" });
    } catch {
      // 409 = already submitted (for example from another tab): show the result anyway
    }
    router.replace(`/student/results/${id}`);
  }, [id, router]);

  // countdown
  useEffect(() => {
    if (!data) return;
    const t = setInterval(() => {
      const left = deadline.current - Date.now();
      setRemaining(left);
      if (left <= 0) {
        clearInterval(t);
        submit(); // time is up
      }
    }, 500);
    return () => clearInterval(t);
  }, [data, submit]);

  async function choose(questionId: number, index: number) {
    if (submitted.current) return;
    setAnswers((a) => ({ ...a, [questionId]: index }));
    setSaving((n) => n + 1);
    setError("");
    try {
      await api(`/api/student/attempts/${id}/answer`, { method: "PUT", json: { questionId, selectedIndex: index } });
    } catch (e) {
      setError((e as Error).message);
    }
    setSaving((n) => n - 1);
  }

  if (error && !data) return <ErrorBox message={error} />;
  if (!data || remaining === null) return <Spinner label="Loading your assessment..." />;

  const answered = data.questions.filter((q: any) => answers[q.id] !== undefined && answers[q.id] !== null).length;
  const low = remaining < 60_000;

  return (
    <div className="mx-auto max-w-3xl">
      {/* sticky bar with the timer */}
      <div className="sticky top-[56px] z-10 -mx-4 mb-4 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur sm:mx-0 sm:rounded-2xl sm:border lg:top-[72px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-slate-900">{data.title}</h1>
            <p className="text-xs text-slate-500">{data.courseCode} · {answered} of {data.questions.length} answered · {saving > 0 ? "Saving..." : "All answers saved"}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className={"rounded-lg px-3 py-1.5 text-center " + (low ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-900")} role="timer" aria-live="off">
              <p className="text-[10px] font-medium uppercase tracking-wide opacity-70">Time left</p>
              <p className="font-mono text-lg font-semibold tabular-nums leading-none">{formatTime(remaining)}</p>
            </div>
            <Button onClick={() => setConfirming(true)} disabled={submitting}>Submit</Button>
          </div>
        </div>
      </div>

      <ErrorBox message={error} />

      <ol className="mt-3 space-y-4">
        {data.questions.map((q: any, i: number) => (
          <li key={q.id}>
            <Card className="p-4 sm:p-5">
              <p className="text-xs text-slate-500">Question {i + 1} of {data.questions.length} · {q.topic}</p>
              <p className="mt-1 text-sm font-medium text-slate-900">{q.text}</p>
              <div className="mt-3 space-y-2">
                {q.options.map((o: string, j: number) => {
                  const picked = answers[q.id] === j;
                  return (
                    <label
                      key={j}
                      className={
                        "flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-sm " +
                        (picked ? "border-indigo-500 bg-indigo-50 text-indigo-900" : "border-slate-200 text-slate-700 hover:bg-slate-50")
                      }
                    >
                      <input type="radio" name={`q${q.id}`} className="mt-0.5 h-4 w-4 accent-indigo-600" checked={picked} onChange={() => choose(q.id, j)} />
                      <span className="min-w-0 break-words"><span className="font-semibold">{"ABCD"[j]}.</span> {o}</span>
                    </label>
                  );
                })}
              </div>
            </Card>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex justify-end">
        <Button onClick={() => setConfirming(true)} disabled={submitting}>Submit assessment</Button>
      </div>

      {confirming && (
        <Modal title="Submit assessment?" onClose={() => setConfirming(false)}>
          <p className="text-sm text-slate-700">
            You have answered {answered} of {data.questions.length} questions.
            {answered < data.questions.length && " Unanswered questions will be marked wrong."} You cannot change your answers after submitting.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirming(false)}>Keep working</Button>
            <Button onClick={submit} disabled={submitting || saving > 0}>{submitting ? "Submitting..." : "Submit now"}</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
