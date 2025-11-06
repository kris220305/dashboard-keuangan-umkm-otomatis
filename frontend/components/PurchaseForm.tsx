import { useForm } from "react-hook-form";
import backend from "~backend/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";

interface PurchaseFormProps {
  companyId: string;
}

interface FormData {
  date: string;
  amount: number;
  method: "CASH" | "BANK" | "CREDIT";
  memo?: string;
}

export default function PurchaseForm({ companyId }: PurchaseFormProps) {
  const { register, handleSubmit, reset, setValue } = useForm<FormData>({
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      method: "CASH",
    },
  });
  const { toast } = useToast();

  const onSubmit = async (data: FormData) => {
    try {
      await backend.transaction.createPurchase({
        companyId,
        ...data,
      });
      toast({
        title: "Berhasil",
        description: "Transaksi pembelian berhasil dicatat",
      });
      reset();
    } catch (error) {
      console.error("Error creating purchase:", error);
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
        <CardTitle>Catat Pembelian</CardTitle>
        <CardDescription>Jurnal otomatis: Debit Persediaan, Kredit Kas/Bank/Utang</CardDescription>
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
            <Label htmlFor="method">Metode Pembayaran *</Label>
            <Select onValueChange={(value) => setValue("method", value as any)} defaultValue="CASH">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CASH">Tunai</SelectItem>
                <SelectItem value="BANK">Transfer Bank</SelectItem>
                <SelectItem value="CREDIT">Kredit (Utang)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="memo">Catatan</Label>
            <Textarea id="memo" {...register("memo")} placeholder="Catatan transaksi..." />
          </div>

          <Button type="submit" className="w-full">
            Simpan Pembelian
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
