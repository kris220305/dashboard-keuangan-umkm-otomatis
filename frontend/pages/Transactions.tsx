import { useParams } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SaleForm from "@/components/SaleForm";
import PurchaseForm from "@/components/PurchaseForm";
import ExpenseForm from "@/components/ExpenseForm";

export default function Transactions() {
  const { companyId } = useParams<{ companyId: string }>();
  const [activeTab, setActiveTab] = useState("sale");

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Catat Transaksi</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="sale">Penjualan</TabsTrigger>
          <TabsTrigger value="purchase">Pembelian</TabsTrigger>
          <TabsTrigger value="expense">Beban</TabsTrigger>
        </TabsList>

        <TabsContent value="sale">
          <SaleForm companyId={companyId!} />
        </TabsContent>

        <TabsContent value="purchase">
          <PurchaseForm companyId={companyId!} />
        </TabsContent>

        <TabsContent value="expense">
          <ExpenseForm companyId={companyId!} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
