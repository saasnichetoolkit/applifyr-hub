import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ readPage: vi.fn(), stream: vi.fn(), from: vi.fn(), update: vi.fn(), eq: vi.fn(), single: vi.fn() }));
vi.mock("@/lib/site-reader.server", () => ({ readPage: mocks.readPage }));
vi.mock("@lovable.dev/ai-gateway", () => ({ streamChatCompletion: mocks.stream, GatewayError: class extends Error {} }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: mocks.from } }));
import { autoReviewApp, reviewNewSubmission } from "@/lib/auto-review.server";

const app = { id: "test-id", title: "Test app", tagline: "A test tool", description: "Original description", website_url: "https://example.com", status: "pending" };
const verdict = { is_legitimate_saas: true, confidence: 0.9, rating: 8.2, summary: "A useful working software tool.", reason: "The website demonstrates a working software product." };

beforeEach(() => {
  vi.resetAllMocks();
  const chain = { select: vi.fn().mockReturnThis(), eq: mocks.eq, maybeSingle: mocks.single, update: mocks.update };
  mocks.from.mockReturnValue(chain);
  mocks.eq.mockReturnValue(chain);
  mocks.update.mockReturnValue(chain);
  mocks.single.mockResolvedValue({ data: app, error: null });
  mocks.readPage.mockResolvedValue({ text: "Working software", title: "Test app" });
  mocks.stream.mockImplementation(async () => (async function* () {
    yield { choices: [{ delta: { content: JSON.stringify(verdict) } }] };
  })());
});

describe("Automatic app reviews", () => {
  it("approves a legitimate site and saves its summary, rating and reason", async () => {
    expect(await autoReviewApp("test-app")).toBe("approved");
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ status: "approved", is_verified: true, rating: 8.2, description: verdict.summary, review_reason: verdict.reason }));
    expect(mocks.eq).toHaveBeenCalledWith("status", "pending");
  });
  it("rejects a non-product and saves the AI reason", async () => {
    mocks.stream.mockImplementation(async () => (async function* () {
      yield { choices: [{ delta: { content: JSON.stringify({ ...verdict, is_legitimate_saas: false, reason: "This is a blog, not a software product." }) } }] };
    })());
    expect(await autoReviewApp("test-app")).toBe("rejected");
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ status: "rejected", is_verified: false, review_reason: "This is a blog, not a software product." }));
  });
  it("rejects an unreachable site with an explanation without calling AI", async () => {
    mocks.readPage.mockRejectedValue(new Error("Unreachable"));
    expect(await autoReviewApp("test-app")).toBe("rejected");
    expect(mocks.stream).not.toHaveBeenCalled();
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ rating: 0, review_reason: expect.stringContaining("could not be reached") }));
  });
  it("preserves the submission on AI failure and explains the pending state", async () => {
    mocks.stream.mockRejectedValue(new Error("Unavailable"));
    expect(await reviewNewSubmission("test-app")).toBe("pending");
    expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ status: "pending", review_reason: expect.stringContaining("temporarily unavailable") }));
  });
  it("does not overwrite an already reviewed app", async () => {
    mocks.single.mockResolvedValue({ data: { ...app, status: "featured" }, error: null });
    expect(await autoReviewApp("test-app")).toBeNull();
    expect(mocks.stream).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("does not return a false verdict when saving the review fails", async () => {
    mocks.eq.mockImplementation((key: string) => key === "status" ? Promise.resolve({ error: { message: "Write failed" } }) : { maybeSingle: mocks.single, eq: mocks.eq });
    expect(await reviewNewSubmission("test-app")).toBe("pending");
  });
});
