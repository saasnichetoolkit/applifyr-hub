import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ insert: vi.fn(), review: vi.fn(), from: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const builder = { inputValidator: () => builder, middleware: () => builder, handler: (handler: unknown) => handler };
  return builder;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/lib/supabase-public.server", () => ({ createPublicClient: () => ({ from: mocks.from }) }));
vi.mock("@/lib/auto-review.server", () => ({ reviewNewSubmission: mocks.review }));
import { submitApp, submitMyApp } from "@/lib/apps.functions";
const data = { title: "Test App", tagline: "A useful test application", description: "A working software application for this submission flow test.", website_url: "https://example.com", category: "productivity" };
type Handler = (args: { data: typeof data; context?: { userId: string; supabase: { from: typeof mocks.from } } }) => Promise<{ status: string }>;
beforeEach(() => { vi.resetAllMocks(); mocks.from.mockReturnValue({ insert: mocks.insert }); mocks.insert.mockResolvedValue({ error: null }); });
describe("Submission entry points", () => {
  it("returns the AI approval for public submissions", async () => {
    mocks.review.mockResolvedValue("approved");
    expect(await (submitApp as unknown as Handler)({ data })).toEqual(expect.objectContaining({ status: "approved" }));
    expect(mocks.review).toHaveBeenCalledWith("test-app");
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ status: "pending" }));
  });
  it("runs AI review for signed-in submissions while keeping ownership", async () => {
    mocks.review.mockResolvedValue("rejected");
    expect(await (submitMyApp as unknown as Handler)({ data, context: { userId: "owner-id", supabase: { from: mocks.from } } })).toEqual(expect.objectContaining({ status: "rejected" }));
    expect(mocks.review).toHaveBeenCalledWith("test-app");
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ submitted_by: "owner-id", status: "pending" }));
  });
});
