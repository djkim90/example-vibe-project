import type { Concept } from "@/lib/concepts";

export async function fetchConcepts(): Promise<Concept[]> {
  const res = await fetch("/api/concepts");
  if (!res.ok) {
    throw new Error(`fetchConcepts failed: ${res.status}`);
  }
  const json = (await res.json()) as { concepts: Concept[] };
  return json.concepts;
}

export type FeedbackPayload = {
  conceptSlug: string;
  rating: number;
  comment?: string;
};

export async function postFeedback(payload: FeedbackPayload) {
  const res = await fetch("/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  // axios는 비-2xx에서 자동 throw하지만 fetch는 throw하지 않으므로 가드 필수
  if (!res.ok) {
    throw new Error(`postFeedback failed: ${res.status}`);
  }
  return res.json();
}
