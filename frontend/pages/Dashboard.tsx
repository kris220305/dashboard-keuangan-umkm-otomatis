import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign, Receipt } from "lucide-react";

export default function Dashboard() {
  const { companyId } = useParams<{ companyId: string }>();

  const today = new Date().toISOString().split("T")[0];
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString()
    .split("T")[0];

  const { data: incomeStatement } = useQuery({
    queryKey: ["income-statement", companyId, startOfMonth, today],
    queryFn: async () => {
      if (!companyId) return null;
      return await backend.report.incomeStatement({ companyId, from: startOfMonth, to: today });
    },
    enabled: !!companyId,
  });

  const { data: balanceSheet } = useQuery({
    queryKey: ["balance-sheet", companyId, today],
    queryFn: async () => {
      if (!companyId) return null;
      return await backend.report.balanceSheet({ companyId, asOf: today });
    },
    enabled: !!companyId,
  });

  const stats = [
    {
      title: "Pendapatan Bulan Ini",
      value: incomeStatement?.totalRevenue || 0,
      icon: TrendingUp,
      trend: "+12.5%",
    },
    {
      title: "Laba Bersih",
      value: incomeStatement?.netIncome || 0,
      icon: DollarSign,
      trend: "+8.2%",
    },
    {
      title: "Total Aset",
      value: balanceSheet?.totalAssets || 0,
      icon: Receipt,
      trend: "+5.4%",
    },
    {
      title: "Total Kewajiban",
      value: balanceSheet?.totalLiabilities || 0,
      icon: TrendingDown,
      trend: "-2.1%",
    },
  ];

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(stat.value)}
                </div>
                <p className="text-xs text-muted-foreground">{stat.trend} dari bulan lalu</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Laba Rugi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pendapatan</span>
                <span className="font-medium">
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(incomeStatement?.totalRevenue || 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">HPP</span>
                <span className="font-medium text-red-600">
                  ({new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(incomeStatement?.totalCogs || 0)})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Laba Kotor</span>
                <span className="font-medium">
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(incomeStatement?.grossProfit || 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Beban</span>
                <span className="font-medium text-red-600">
                  ({new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(incomeStatement?.totalExpenses || 0)})
                </span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-semibold">Laba Bersih</span>
                <span className="font-semibold text-green-600">
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(incomeStatement?.netIncome || 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Neraca</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Aset</span>
                <span className="font-medium">
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(balanceSheet?.totalAssets || 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Kewajiban</span>
                <span className="font-medium">
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(balanceSheet?.totalLiabilities || 0)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-semibold">Total Ekuitas</span>
                <span className="font-semibold">
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(balanceSheet?.totalEquity || 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
