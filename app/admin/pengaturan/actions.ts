"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

export async function setShowUnpaid(show: boolean): Promise<ActionResult> {
  if (typeof show !== "boolean") return { error: "Nilai tidak valid" };

  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("app_settings")
    .upsert({ key: "show_unpaid_members", value: show, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) return { error: "Gagal menyimpan pengaturan." };

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/pengaturan");
  return {};
}

function isHttpsUrl(v: string): boolean {
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
}

const proofSchema = z.object({
  url: z
    .string()
    .trim()
    .max(500, "Tautan maksimal 500 karakter")
    .refine((v) => v === "" || isHttpsUrl(v), "Tautan harus diawali https://"),
  isPublic: z.boolean(),
});

export async function saveProofLink(values: unknown): Promise<ActionResult> {
  const parsed = proofSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };

  const { supabase } = await requireAdmin();
  const now = new Date().toISOString();
  const { error } = await supabase.from("app_settings").upsert(
    [
      { key: "proof_spreadsheet_url", value: parsed.data.url, updated_at: now },
      { key: "proof_link_public", value: parsed.data.isPublic, updated_at: now },
    ],
    { onConflict: "key" }
  );
  if (error) return { error: "Gagal menyimpan tautan." };

  revalidatePath("/");
  revalidatePath("/admin/laporan");
  revalidatePath("/admin/pengaturan");
  return {};
}