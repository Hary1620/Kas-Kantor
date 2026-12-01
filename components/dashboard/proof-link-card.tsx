import { ExternalLink, FileSpreadsheet } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ProofLinkCard({ url }: { url: string }) {
  return (
    <Card className="bg-brand-light shadow-sm">
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <FileSpreadsheet className="size-8 text-primary" />
          <div>
            <p className="font-semibold">Bukti Transaksi</p>
            <p className="text-sm text-muted-foreground">Lihat bukti pembayaran dan pengeluaran kas.</p>
          </div>
        </div>
        <a href={url} target="_blank" rel="noopener noreferrer" className={buttonVariants()}>
          <ExternalLink className="size-4" />
          Buka spreadsheet
        </a>
      </CardContent>
    </Card>
  );
}