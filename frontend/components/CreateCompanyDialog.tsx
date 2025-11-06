import { useState } from "react";
import { useForm } from "react-hook-form";
import backend from "~backend/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";

interface CreateCompanyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

interface FormData {
  name: string;
  sector: "KULINER" | "KONVEKSI" | "PERDAGANGAN" | "JASA" | "LAINNYA";
  npwp?: string;
  nib?: string;
  address?: string;
  fiscalYearStart: string;
}

export default function CreateCompanyDialog({ open, onOpenChange, onSuccess }: CreateCompanyDialogProps) {
  const { register, handleSubmit, setValue, watch, reset } = useForm<FormData>({
    defaultValues: {
      fiscalYearStart: new Date().toISOString().split("T")[0],
    },
  });
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data: FormData) => {
    try {
      setIsSubmitting(true);
      await backend.company.create(data);
      toast({
        title: "Berhasil",
        description: "Perusahaan berhasil dibuat",
      });
      reset();
      onSuccess();
    } catch (error) {
      console.error("Error creating company:", error);
      toast({
        title: "Gagal",
        description: "Gagal membuat perusahaan",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Perusahaan Baru</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Nama Perusahaan *</Label>
            <Input id="name" {...register("name", { required: true })} />
          </div>

          <div>
            <Label htmlFor="sector">Sektor Usaha *</Label>
            <Select onValueChange={(value) => setValue("sector", value as any)} defaultValue="PERDAGANGAN">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="KULINER">Kuliner</SelectItem>
                <SelectItem value="KONVEKSI">Konveksi</SelectItem>
                <SelectItem value="PERDAGANGAN">Perdagangan</SelectItem>
                <SelectItem value="JASA">Jasa</SelectItem>
                <SelectItem value="LAINNYA">Lainnya</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="npwp">NPWP</Label>
            <Input id="npwp" {...register("npwp")} placeholder="xx.xxx.xxx.x-xxx.xxx" />
          </div>

          <div>
            <Label htmlFor="nib">NIB</Label>
            <Input id="nib" {...register("nib")} />
          </div>

          <div>
            <Label htmlFor="address">Alamat</Label>
            <Input id="address" {...register("address")} />
          </div>

          <div>
            <Label htmlFor="fiscalYearStart">Mulai Tahun Fiskal *</Label>
            <Input id="fiscalYearStart" type="date" {...register("fiscalYearStart", { required: true })} />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
