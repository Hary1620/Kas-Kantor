
import { Suspense } from "react";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { PaymentMethods } from "@/components/dashboard/payment-methods";
import { getDashboardData } from "@/lib/data/dashboard";
import { ProofLinkCard } from "@/components/dashboard/proof-link-card";
import { getPublicProofLink } from "@/lib/data/proof-link";

async function PublicDashboardContent() {
  const data = await getDashboardData();
  const proofUrl = await getPublicProofLink();

  return (
    <>
      <DashboardView data={data} />
      {proofUrl && <ProofLinkCard url={proofUrl} />}
      <PaymentMethods methods={data.methods} />
    </>
  );
}

export default function PublicDashboardPage() {
  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">Uang Kas Asik-Asik</h1>
        <p className="text-sm text-muted-foreground">
         Ringkasan keuangan kita bersama.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="py-6 text-sm text-muted-foreground">
            Memuat ringkasan keuangan...
          </div>
        }
      >
        <PublicDashboardContent />
      </Suspense>
    </>
  );
}
