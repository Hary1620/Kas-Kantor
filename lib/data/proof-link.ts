import { createClient } from "@/lib/supabase/server";

export async function getPublicProofLink(): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_proof_link");
  if (error) return null; // gangguan kecil di sini tidak boleh merusak dashboard
  return typeof data === "string" && data ? data : null;
}