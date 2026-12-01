import Link from "next/link";
import { ExternalLink, FileSpreadsheet } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function ReportsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("app_settings").select("value").eq("key", "proof_spreadsheet_url").maybeSingle();
  if (error) throw new Error(error.message);
  const url = typeof data?.value === "string" ? data.value : "";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Laporan</h1>
        <p className="text-sm text-muted-foreground">Akses bukti transaksi melalui spreadsheet.</p>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="size-5 text-primary" />
            Bukti Transaksi
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {url ? (
            <>
              <p className="text-sm text-muted-foreground">Spreadsheet akan terbuka di tab baru.</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className={buttonVariants()}>
                <ExternalLink className="size-4" />
                Buka spreadsheet bukti transaksi
              </a>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">Tautan spreadsheet belum diatur.</p>
              <Link href="/admin/pengaturan" className={buttonVariants({ variant: "outline" })}>
                Atur di Pengaturan
              </Link>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}