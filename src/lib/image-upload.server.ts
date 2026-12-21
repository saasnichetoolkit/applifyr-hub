import { decodeImage } from "@/lib/image-upload";

// Only signs the new object created by this request; never accepts an existing path.
export async function storePromotionalImage(dataUrl: string) {
  const image = decodeImage(dataUrl);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const path = `${crypto.randomUUID()}.${image.extension}`;
  const bucket = supabaseAdmin.storage.from("app-media");
  const { error } = await bucket.upload(path, image.bytes, { contentType: image.contentType, upsert: false });
  if (error) throw new Error("Could not upload that image. Try again.");
  const { data, error: signError } = await bucket.createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  if (signError || !data) throw new Error("Could not create the image link. Try again.");
  return data.signedUrl;
}