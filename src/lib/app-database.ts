import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Additive contract for the staged review_reason migration. Generated types remain untouched.
type Apps = Database["public"]["Tables"]["apps"];
type ReviewDatabase = Omit<Database, "public"> & {
  public: Omit<Database["public"], "Tables"> & {
    Tables: Omit<Database["public"]["Tables"], "apps"> & {
      apps: Omit<Apps, "Row" | "Insert" | "Update"> & {
        Row: Apps["Row"] & { review_reason: string | null };
        Insert: Apps["Insert"] & { review_reason?: string | null };
        Update: Apps["Update"] & { review_reason?: string | null };
      };
    };
  };
};

export function withReviewFields(client: SupabaseClient<Database>): SupabaseClient<ReviewDatabase> {
  return client as unknown as SupabaseClient<ReviewDatabase>;
}
