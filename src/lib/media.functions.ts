import { createServerFn } from "@tanstack/react-start";
import { imageUploadSchema } from "@/lib/image-upload";

export const uploadPromotionalImage = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => imageUploadSchema.parse(input))
  .handler(async ({ data }) => {
    const { storePromotionalImage } = await import("@/lib/image-upload.server");
    return storePromotionalImage(data.dataUrl);
  });