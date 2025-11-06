import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Building2, FileText, LayoutDashboard, Receipt, BookOpen, Calculator } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const companyId = location.pathname.split("/")[2];

  const navigation = [
    { name: "Perusahaan", href: "/companies", icon: Building2 },
    ...(companyId
      ? [
          { name: "Dashboard", href: `/dashboard/${companyId}`, icon: LayoutDashboard },
          { name: "Transaksi", href: `/transactions/${companyId}`, icon: Receipt },
          { name: "Jurnal", href: `/journals/${companyId}`, icon: BookOpen },
          { name: "Akun", href: `/accounts/${companyId}`, icon: FileText },
          { name: "Laporan", href: `/reports/${companyId}`, icon: FileText },
          { name: "Pajak", href: `/tax/${companyId}`, icon: Calculator },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card">
          <div className="flex h-16 items-center border-b px-6">
            <Building2 className="h-6 w-6 text-primary" />
            <span className="ml-2 text-lg font-semibold">UMKM Akuntansi</span>
          </div>
          <nav className="space-y-1 p-4">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <button
                  key={item.name}
                  onClick={() => navigate(item.href)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="ml-64 flex-1">
          <div className="container mx-auto px-6 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
