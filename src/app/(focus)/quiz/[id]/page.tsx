"use client";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useApp } from "@/components/AppState";
import { QuizRunner, type PubQ, type SubmitResult } from "@/components/QuizRunner";
import { Results } from "@/components/Results";
import { api } from "@/lib/client/api";

export default function Page() {
  return <Suspense fallback={null}><QuizPage /></Suspense>;
}

function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const { celebrate } = useApp();
  const [d, setD] = useState<{ lesson: { title: string; quiz: PubQ[] }; region: { id: string; name: string } } | null>(null);
  const [res, setRes] = useState<SubmitResult | null>(null);
  useEffect(() => { api<typeof d>(`/api/lesson/${id}`).then(setD); }, [id]);
  if (!d) return null;
  if (res) {
    const perfect = res.score === res.total;
    return <Results r={res} title={perfect ? "Flawless." : res.score >= res.total / 2 ? "Nicely done." : "A good start."}
      line={perfect ? "Not a single slip. The checkpoint won't know what hit it." : "The cards you missed are in your deck now. Revise them, then face the checkpoint."}
      primary={{ href: `/boss/${d.region.id}`, label: "Face the checkpoint" }} secondary={{ href: "/ml", label: "Back to the map" }} />;
  }
  return (
    <QuizRunner kind="quiz" scope={id} questions={d.lesson.quiz} onDone={(r) => { setRes(r); celebrate(r.rewards); }}
      header={<p className="eyebrow mt-4">{d.region.name} · {d.lesson.title}</p>} />
  );
}
