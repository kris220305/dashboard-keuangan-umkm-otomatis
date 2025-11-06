import { useParams } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import DateRangePicker from "@/components/DateRangePicker";

export default function Tax() {
  const { companyId } = useParams<{ companyId: string }>();
  const today = new Date().toISOString().split("T")[0];
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString()
    .split("T")[0];

  const [dateRange, setDateRange] = useState({ from: startOfMonth, to: today });

  const { data } = useQuery({
    queryKey: ["tax-summary", companyId, dateRange.from, dateRange.to],
    queryFn: async () => {
      if (!companyId) return null;
      return await backend.tax.umkmSummary({
        companyId,
        from: dateRange.from,
        to: dateRange.to,
      });
    },
    enabled: !!companyId,
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Ringkasan Pajak UMKM</h1>
          <p className="text-muted-foreground">PPh Final UMKM (0.5% dari omzet)</p>
        </div>
        <DateRangePicker value={dateRange} onChange={setDateRange} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Omzet</CardTitle>
            <CardDescription>Periode yang dipilih</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
              }).format(data?.totalRevenue || 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tarif Pajak</CardTitle>
            <CardDescription>PPh Final UMKM</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{((data?.taxRate || 0) * 100).toFixed(2)}%</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Estimasi Pajak</CardTitle>
            <CardDescription>Wajib disetor</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
              }).format(data?.estimatedTax || 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Informasi Pajak UMKM</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold">PPh Final UMKM</h3>
            <p className="text-sm text-muted-foreground">
              Wajib Pajak dengan peredaran bruto tertentu dapat menggunakan tarif PPh Final 0.5% dari omzet
              bruto.
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Cara Pembayaran</h3>
            <p className="text-sm text-muted-foreground">
              Pajak dibayarkan paling lambat tanggal 15 bulan berikutnya melalui bank persepsi atau pos
              persepsi dengan menggunakan SSP (Surat Setoran Pajak).
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Pelaporan SPT</h3>
            <p className="text-sm text-muted-foreground">
              SPT Tahunan PPh dilaporkan paling lambat 3 bulan setelah akhir tahun pajak melalui e-Filing
              atau e-Form.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
