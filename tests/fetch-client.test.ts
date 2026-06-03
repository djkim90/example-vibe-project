import { describe, it, expect, vi, beforeEach } from "vitest";
import { postFeedback } from "@/lib/api/fetch-client";

describe("lib/api/fetch-client postFeedback", () => {
  beforeEach(() => {
    // 각 테스트마다 fetch 모킹 초기화
    vi.restoreAllMocks();
  });

  it("성공 시 응답 JSON을 그대로 반환하고 /api/feedback에 POST한다", async () => {
    const result = { id: "fb_1", savedAt: "2026-06-03T00:00:00.000Z" };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(result),
    });
    vi.stubGlobal("fetch", fetchMock);

    const payload = { conceptSlug: "agent-loop", rating: 5, comment: "좋아요" };
    const returned = await postFeedback(payload);

    expect(returned).toEqual(result);
    expect(fetchMock).toHaveBeenCalledWith("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  });

  it("비-2xx 응답이면 throw한다", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      postFeedback({ conceptSlug: "agent-loop", rating: 1 }),
    ).rejects.toThrow(/postFeedback failed: 400/);
  });

  it("네트워크 에러로 fetch가 reject되면 그대로 전파한다", async () => {
    // fetch 자체가 실패(네트워크 단절 등)하는 상황
    const fetchMock = vi.fn().mockRejectedValue(new Error("Network down"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      postFeedback({ conceptSlug: "agent-loop", rating: 3 }),
    ).rejects.toThrow(/Network down/);
  });

  it("응답 JSON 파싱에 실패하면 throw한다", async () => {
    // 상태는 2xx지만 본문이 유효한 JSON이 아니라 res.json()이 reject되는 상황
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.reject(new SyntaxError("Unexpected token")),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      postFeedback({ conceptSlug: "agent-loop", rating: 4 }),
    ).rejects.toThrow(/Unexpected token/);
  });
});
