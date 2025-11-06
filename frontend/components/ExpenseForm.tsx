import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";

interface ExpenseFormProps {
  companyId: string;
}

interface FormData {
  date: string;
  amount: number;
  method: "CASH" | "BANK";
  expenseAccountCode: string;
  memo?: string;
}

export default function ExpenseForm({ companyId }: ExpenseFormProps) {
  const { register, handleSubmit, reset, setValue, watch } = useForm<FormData>({
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      method: "CASH",
      expenseAccountCode: "6101",
    },
  });
  const { toast } = useToast();

  const { data: accounts } = useQuery({
    queryKey: ["accounts", companyId],
    queryFn: async () => {
      return await backend.account.list({ companyId });
    },
  });

  const expenseAccounts = accounts?.accounts.filter((a) => a.type === "EXPENSE") || [];

  const onSubmit = async (data: FormData) => {
    try {
      await backend.transaction.createExpense({
        companyId,
        ...data,
      });
      toast({
        title: "Berhasil",
        description: "Transaksi beban berhasil dicatat",
      });
      reset();
    } catch (error) {
      console.error("Error creating expense:", error);
      toast({
        title: "Gagal",
        description: "Gagal mencatat transaksi",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Catat Beban</CardTitle>
        <CardDescription>Jurnal otomatis: Debit Beban, Kredit Kas/Bank</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="date">Tanggal *</Label>
            <Input id="date" type="date" {...register("date", { required: true })} />
          </div>

          <div>
            <Label htmlFor="amount">Jumlah *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              {...register("amount", { required: true, valueAsNumber: true })}
            />
          </div>

          <div>
            <Label htmlFor="expenseAccountCode">Jenis Beban *</Label>
            <Select
              onValueChange={(value) => setValue("expenseAccountCode", value)}
              defaultValue="6101"
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {expenseAccounts.map((account) => (
                  <SelectItem key={account.code} value={account.code}>
                    {account.code} - {account.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="method">Metode Pembayaran *</Label>
            <Select onValueChange={(value) => setValue("method", value as any)} defaultValue="CASH">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CASH">Tunai</SelectItem>
                <SelectItem value="BANK">Transfer Bank</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="memo">Catatan</Label>
            <Textarea id="memo" {...register("memo")} placeholder="Catatan transaksi..." />
          </div>

          <Button type="submit" className="w-full">
            Simpan Beban
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
