"use client";

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatRupiah } from "@/lib/format";

type Point = { label: string; income: number; expense: number };

function compact(v: number): string {
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `${+(v / 1_000_000).toFixed(1)}jt`;
  if (abs >= 1_000) return `${Math.round(v / 1_000)}rb`;
  return String(v);
}

export function FinanceChart({ data, openingBalance = 0 }: { data: Point[]; openingBalance?: number }) {
  let running = openingBalance;
  const balanceData = data.map((d) => {
    running += d.income - d.expense;
    return { label: d.label, balance: running };
  });
  const tooltipValue = (v: unknown) => formatRupiah(Number(v));

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Grafik Keuangan</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Belum ada transaksi untuk ditampilkan. Grafik akan muncul setelah ada pemasukan atau pengeluaran.
          </p>
        ) : (
          <Tabs defaultValue="compare">
            <TabsList>
              <TabsTrigger value="compare">Pemasukan vs Pengeluaran</TabsTrigger>
              <TabsTrigger value="balance">Perkembangan Saldo</TabsTrigger>
            </TabsList>

            <TabsContent value="compare">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" />
                    <YAxis width={48} tickFormatter={compact} />
                    <Tooltip formatter={tooltipValue} />
                    <Legend />
                    <Bar dataKey="income" name="Pemasukan" fill="#2563eb" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Pengeluaran" fill="#dc2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="balance">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <LineChart data={balanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" />
                    <YAxis width={48} tickFormatter={compact} />
                    <Tooltip formatter={tooltipValue} />
                    <Line type="monotone" dataKey="balance" name="Saldo" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}