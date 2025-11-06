import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus, Building2 } from "lucide-react";
import backend from "~backend/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import CreateCompanyDialog from "@/components/CreateCompanyDialog";
import { useState } from "react";

export default function Companies() {
  const navigate = useNavigate();
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["companies"],
    queryFn: async () => {
      return await backend.company.list();
    },
  });

  if (isLoading) {
    return <div className="text-center">Memuat...</div>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Perusahaan Saya</h1>
          <p className="text-muted-foreground">Kelola perusahaan UMKM Anda</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Tambah Perusahaan
        </Button>
      </div>

      {data?.companies.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Building2 className="h-16 w-16 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">Belum ada perusahaan</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Mulai dengan membuat perusahaan pertama Anda
            </p>
            <Button className="mt-4" onClick={() => setShowCreateDialog(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Perusahaan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data?.companies.map((company) => (
            <Card
              key={company.id}
              className="cursor-pointer transition-shadow hover:shadow-lg"
              onClick={() => navigate(`/dashboard/${company.id}`)}
            >
              <CardHeader>
                <CardTitle>{company.name}</CardTitle>
                <CardDescription>
                  {company.sector} {company.npwp ? `• NPWP: ${company.npwp}` : ""}
                </CardDescription>
              </CardHeader>
              {company.address && (
                <CardContent>
                  <p className="text-sm text-muted-foreground">{company.address}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      <CreateCompanyDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => {
          refetch();
          setShowCreateDialog(false);
        }}
      />
    </div>
  );
}
