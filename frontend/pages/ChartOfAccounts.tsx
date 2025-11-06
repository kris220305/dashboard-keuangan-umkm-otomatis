import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function ChartOfAccounts() {
  const { companyId } = useParams<{ companyId: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ["accounts", companyId],
    queryFn: async () => {
      if (!companyId) return null;
      return await backend.account.list({ companyId });
    },
    enabled: !!companyId,
  });

  if (isLoading) {
    return <div className="text-center">Memuat...</div>;
  }

  const accountsByType = data?.accounts.reduce((acc, account) => {
    if (!acc[account.type]) {
      acc[account.type] = [];
    }
    acc[account.type].push(account);
    return acc;
  }, {} as Record<string, typeof data.accounts>);

  const typeLabels: Record<string, string> = {
    ASSET: "Aset",
    LIABILITY: "Kewajiban",
    EQUITY: "Ekuitas",
    REVENUE: "Pendapatan",
    EXPENSE: "Beban",
    COGS: "Harga Pokok Penjualan",
    CONTRA: "Akun Kontra",
  };

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Chart of Accounts</h1>

      <div className="space-y-6">
        {Object.entries(accountsByType || {}).map(([type, accounts]) => (
          <Card key={type}>
            <CardHeader>
              <CardTitle>{typeLabels[type] || type}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode</TableHead>
                    <TableHead>Nama Akun</TableHead>
                    <TableHead className="text-right">Saldo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell className="font-mono">{account.code}</TableCell>
                      <TableCell>{account.name}</TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(account.balance)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
