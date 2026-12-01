import { Check, X } from "lucide-react";
import { ProofLinkForm } from "@/components/settings/proof-link-form";
import { UnpaidToggle } from "@/components/settings/unpaid-toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();
  const [settings, health] = await Promise.all([
    supabase
      .from("app_settings")
      .select("key, value")
      .in("key", ["show_unpaid_members", "proof_spreadsheet_url", "proof_link_public"]),
    supabase.rpc("ledger_health"),
  ]);
  if (settings.error) throw new Error(settings.error.message);

  const value = (key: string) => (settings.data ?? []).find((s: { key: string }) => s.key === key)?.value;
  const proofUrl = typeof value("proof_spreadsheet_url") === "string" ? (value("proof_spreadsheet_url") as string) : "";

  const checks: { check_name: string; problem_count: number }[] = health.data ?? [];
  const problems = checks.reduce((sum, c) => sum + c.problem_count, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pengaturan</h1>
        <p className="text-sm text-muted-foreground">Atur informasi yang tampil di halaman publik.</p>
      </div>

      <UnpaidToggle initial={value("show_unpaid_members") === true} />
      <ProofLinkForm initialUrl={proofUrl} initialPublic={value("proof_link_public") === true} />

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Pemeriksaan Integritas Data</CardTitle>
          <p className="text-sm text-muted-foreground">
            Memeriksa konsistensi pembayaran, transaksi, kewajiban, dan saldo setiap halaman ini dibuka.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {health.error ? (
            <p className="rounded-md bg-red-50 p-3 text-sm text-expense">Pemeriksaan gagal dijalankan: {health.error.message}</p>
          ) : (
            <>
              <p className={`text-sm font-medium ${problems === 0 ? "text-income" : "text-expense"}`}>
                {problems === 0 ? "Semua pemeriksaan lulus." : `${problems} masalah ditemukan. Periksa sebelum melanjutkan pencatatan.`}
              </p>
              <ul className="divide-y rounded-md border">
                {checks.map((c) => (
                  <li key={c.check_name} className="flex items-center gap-3 px-3 py-2 text-sm">
                    {c.problem_count === 0 ? (
                      <Check className="size-4 shrink-0 text-income" />
                    ) : (
                      <X className="size-4 shrink-0 text-expense" />
                    )}
                    <span className="flex-1">{c.check_name}</span>
                    <span className={c.problem_count === 0 ? "text-muted-foreground" : "font-semibold text-expense"}>
                      {c.problem_count}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}