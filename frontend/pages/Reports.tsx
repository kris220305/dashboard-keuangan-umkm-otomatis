import { useParams } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import DateRangePicker from "@/components/DateRangePicker";

export default function Reports() {
  const { companyId } = useParams<{ companyId: string }>();
  const today = new Date().toISOString().split("T")[0];
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString()
    .split("T")[0];

  const [dateRange, setDateRange] = useState({ from: startOfMonth, to: today });

  const { data: incomeStatement } = useQuery({
    queryKey: ["income-statement", companyId, dateRange.from, dateRange.to],
    queryFn: async () => {
      if (!companyId) return null;
      return await backend.report.incomeStatement({
        companyId,
        from: dateRange.from,
        to: dateRange.to,
      });
    },
    enabled: !!companyId,
  });

  const { data: balanceSheet } = useQuery({
    queryKey: ["balance-sheet", companyId, dateRange.to],
    queryFn: async () => {
      if (!companyId) return null;
      return await backend.report.balanceSheet({ companyId, asOf: dateRange.to });
    },
    enabled: !!companyId,
  });

  const { data: cashFlow } = useQuery({
    queryKey: ["cash-flow", companyId, dateRange.from, dateRange.to],
    queryFn: async () => {
      if (!companyId) return null;
      return await backend.report.cashFlow({ companyId, from: dateRange.from, to: dateRange.to });
    },
    enabled: !!companyId,
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Laporan Keuangan</h1>
        <DateRangePicker value={dateRange} onChange={setDateRange} />
      </div>

      <Tabs defaultValue="income">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="income">Laba Rugi</TabsTrigger>
          <TabsTrigger value="balance">Neraca</TabsTrigger>
          <TabsTrigger value="cashflow">Arus Kas</TabsTrigger>
        </TabsList>

        <TabsContent value="income">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Laporan Laba Rugi</CardTitle>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Ekspor PDF
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={2} className="font-semibold">
                      PENDAPATAN
                    </TableCell>
                  </TableRow>
                  {incomeStatement?.revenue.map((item) => (
                    <TableRow key={item.code}>
                      <TableCell className="pl-8">{item.name}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t">
                    <TableCell className="font-semibold">Total Pendapatan</TableCell>
                    <TableCell className="text-right font-semibold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(incomeStatement?.totalRevenue || 0)}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell colSpan={2} className="font-semibold">
                      HARGA POKOK PENJUALAN
                    </TableCell>
                  </TableRow>
                  {incomeStatement?.cogs.map((item) => (
                    <TableRow key={item.code}>
                      <TableCell className="pl-8">{item.name}</TableCell>
                      <TableCell className="text-right">
                        ({new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(item.amount)})
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t">
                    <TableCell className="font-semibold">Laba Kotor</TableCell>
                    <TableCell className="text-right font-semibold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(incomeStatement?.grossProfit || 0)}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell colSpan={2} className="font-semibold">
                      BEBAN OPERASIONAL
                    </TableCell>
                  </TableRow>
                  {incomeStatement?.expenses.map((item) => (
                    <TableRow key={item.code}>
                      <TableCell className="pl-8">{item.name}</TableCell>
                      <TableCell className="text-right">
                        ({new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(item.amount)})
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t-2">
                    <TableCell className="font-bold">LABA BERSIH</TableCell>
                    <TableCell className="text-right font-bold text-green-600">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(incomeStatement?.netIncome || 0)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="balance">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Neraca</CardTitle>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Ekspor PDF
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={2} className="font-semibold">
                      ASET
                    </TableCell>
                  </TableRow>
                  {balanceSheet?.assets.map((item) => (
                    <TableRow key={item.code}>
                      <TableCell className="pl-8">{item.name}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(item.balance)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t">
                    <TableCell className="font-semibold">Total Aset</TableCell>
                    <TableCell className="text-right font-semibold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(balanceSheet?.totalAssets || 0)}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell colSpan={2} className="font-semibold">
                      KEWAJIBAN
                    </TableCell>
                  </TableRow>
                  {balanceSheet?.liabilities.map((item) => (
                    <TableRow key={item.code}>
                      <TableCell className="pl-8">{item.name}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(item.balance)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t">
                    <TableCell className="font-semibold">Total Kewajiban</TableCell>
                    <TableCell className="text-right font-semibold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(balanceSheet?.totalLiabilities || 0)}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell colSpan={2} className="font-semibold">
                      EKUITAS
                    </TableCell>
                  </TableRow>
                  {balanceSheet?.equity.map((item) => (
                    <TableRow key={item.code}>
                      <TableCell className="pl-8">{item.name}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(item.balance)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t-2">
                    <TableCell className="font-bold">Total Ekuitas</TableCell>
                    <TableCell className="text-right font-bold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(balanceSheet?.totalEquity || 0)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cashflow">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Laporan Arus Kas (Metode Tidak Langsung)</CardTitle>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Ekspor PDF
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={2} className="font-semibold">
                      AKTIVITAS OPERASI
                    </TableCell>
                  </TableRow>
                  {cashFlow?.operating.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="pl-8">{item.description}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t">
                    <TableCell className="font-semibold">Kas Bersih dari Aktivitas Operasi</TableCell>
                    <TableCell className="text-right font-semibold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(cashFlow?.netOperating || 0)}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell colSpan={2} className="font-semibold">
                      AKTIVITAS INVESTASI
                    </TableCell>
                  </TableRow>
                  {cashFlow?.investing.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="pl-8">{item.description}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t">
                    <TableCell className="font-semibold">Kas Bersih dari Aktivitas Investasi</TableCell>
                    <TableCell className="text-right font-semibold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(cashFlow?.netInvesting || 0)}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell colSpan={2} className="font-semibold">
                      AKTIVITAS PENDANAAN
                    </TableCell>
                  </TableRow>
                  {cashFlow?.financing.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="pl-8">{item.description}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t">
                    <TableCell className="font-semibold">Kas Bersih dari Aktivitas Pendanaan</TableCell>
                    <TableCell className="text-right font-semibold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(cashFlow?.netFinancing || 0)}
                    </TableCell>
                  </TableRow>

                  <TableRow className="border-t-2">
                    <TableCell className="font-bold">Kenaikan (Penurunan) Bersih Kas</TableCell>
                    <TableCell className="text-right font-bold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(cashFlow?.netCashFlow || 0)}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>Kas Awal Periode</TableCell>
                    <TableCell className="text-right">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(cashFlow?.openingCash || 0)}
                    </TableCell>
                  </TableRow>

                  <TableRow className="border-t-2">
                    <TableCell className="font-bold">Kas Akhir Periode</TableCell>
                    <TableCell className="text-right font-bold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(cashFlow?.closingCash || 0)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
