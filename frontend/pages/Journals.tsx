import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Journals() {
  const { companyId } = useParams<{ companyId: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ["journals", companyId],
    queryFn: async () => {
      if (!companyId) return null;
      return await backend.journal.list({ companyId });
    },
    enabled: !!companyId,
  });

  if (isLoading) {
    return <div className="text-center">Memuat jurnal...</div>;
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Jurnal Umum</h1>

      <div className="space-y-4">
        {data?.journals.map((journal) => (
          <Card key={journal.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-base">
                    {new Date(journal.date).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </CardTitle>
                  <CardDescription>{journal.memo}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <span className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
                    {journal.source}
                  </span>
                  {journal.locked && (
                    <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">
                      Terkunci
                    </span>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Akun</TableHead>
                    <TableHead className="text-right">Debit</TableHead>
                    <TableHead className="text-right">Kredit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {journal.lines.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell>
                        {line.accountCode} - {line.accountName}
                        {line.memo && (
                          <span className="ml-2 text-xs text-muted-foreground">({line.memo})</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {line.debit > 0 &&
                          new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            minimumFractionDigits: 0,
                          }).format(line.debit)}
                      </TableCell>
                      <TableCell className="text-right">
                        {line.credit > 0 &&
                          new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            minimumFractionDigits: 0,
                          }).format(line.credit)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t-2 font-semibold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(journal.lines.reduce((sum, line) => sum + line.debit, 0))}
                    </TableCell>
                    <TableCell className="text-right">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(journal.lines.reduce((sum, line) => sum + line.credit, 0))}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
