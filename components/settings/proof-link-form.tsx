"use client";

import { useState, useTransition } from "react";
import { saveProofLink } from "@/app/admin/pengaturan/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProofLinkForm({ initialUrl, initialPublic }: { initialUrl: string; initialPublic: boolean }) {
  const [url, setUrl] = useState(initialUrl);
  const [isPublic, setIsPublic] = useState(initialPublic);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const res = await saveProofLink({ url, isPublic });
      setMessage(res.error ? { ok: false, text: res.error } : { ok: true, text: "Tersimpan." });
    });
  }

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Tautan Bukti Transaksi</CardTitle>
        <p className="text-sm text-muted-foreground">
          Tautan ke spreadsheet bukti transaksi. Kosongkan untuk menghapus tautan.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="proof-url">Tautan spreadsheet</Label>
            <Input
              id="proof-url"
              type="url"
              inputMode="url"
              placeholder="https://..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-[#2563eb]"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            <span>
              <span className="font-medium">Tampilkan di dashboard publik</span>
              <span className="block text-sm text-muted-foreground">
                Jika aktif, siapa pun yang membuka dashboard bisa mengeklik tautan ini. Pastikan isi spreadsheet aman
                dilihat umum.
              </span>
            </span>
          </label>
          {message && (
            <p className={`rounded-md p-3 text-sm ${message.ok ? "bg-green-50 text-income" : "bg-red-50 text-expense"}`}>
              {message.text}
            </p>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? "Menyimpan..." : "Simpan"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}