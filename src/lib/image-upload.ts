import { z } from "zod";

export const IMAGE_LIMIT = 5 * 1024 * 1024;
export const imageUploadSchema = z.object({
  dataUrl: z.string().max(Math.ceil(IMAGE_LIMIT / 3) * 4 + 100)
    .regex(/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/, "Choose a supported image file."),
});

export function decodeImage(dataUrl: string) {
  const { dataUrl: valid } = imageUploadSchema.parse({ dataUrl });
  const comma = valid.indexOf(",");
  const contentType = valid.slice(5, valid.indexOf(";"));
  const raw = atob(valid.slice(comma + 1));
  if (!raw.length || raw.length > IMAGE_LIMIT) throw new Error("Images must be under 5 MB.");
  const bytes = Uint8Array.from(raw, (char) => char.charCodeAt(0));
  const extension = contentType === "image/svg+xml" ? "svg" : contentType.slice(6);
  return { bytes, contentType, extension };
}