import { beforeEach, describe, expect, it, vi } from "vitest";
import { decodeImage, imageUploadSchema, IMAGE_LIMIT } from "@/lib/image-upload";

const mocks = vi.hoisted(() => ({ upload: vi.fn(), sign: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { storage: { from: mocks.from } } }));
import { storePromotionalImage } from "@/lib/image-upload.server";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.from.mockReturnValue({ upload: mocks.upload, createSignedUrl: mocks.sign });
  mocks.upload.mockResolvedValue({ error: null });
  mocks.sign.mockResolvedValue({ data: { signedUrl: "https://example.com/shared-image" }, error: null });
});

describe("Public promotional image links", () => {
  it("signs only the newly uploaded object, without reading other files", async () => {
    expect(await storePromotionalImage("data:image/png;base64,aGVsbG8=")).toBe("https://example.com/shared-image");
    const path = mocks.upload.mock.calls[0]?.[0];
    expect(path).toMatch(/^[a-f0-9-]+\.png$/);
    expect(mocks.sign).toHaveBeenCalledWith(path, 315360000);
  });
  it("never signs a file when the upload fails", async () => {
    mocks.upload.mockResolvedValue({ error: { message: "Failed" } });
    await expect(storePromotionalImage("data:image/png;base64,aGVsbG8=")).rejects.toThrow("Could not upload");
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("rejects paths and non-image uploads", () => {
    expect(imageUploadSchema.safeParse({ dataUrl: "existing-image.png" }).success).toBe(false);
    expect(imageUploadSchema.safeParse({ dataUrl: "data:text/html;base64,aGVsbG8=" }).success).toBe(false);
  });
  it("rejects images above the existing five megabyte limit", () => {
    expect(() => decodeImage(`data:image/png;base64,${btoa("x".repeat(IMAGE_LIMIT + 1))}`)).toThrow();
  });
});