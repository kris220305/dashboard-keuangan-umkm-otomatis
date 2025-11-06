import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ClerkProvider } from "@clerk/clerk-react";
import { Toaster } from "@/components/ui/toaster";
import Dashboard from "./pages/Dashboard";
import Companies from "./pages/Companies";
import Transactions from "./pages/Transactions";
import Reports from "./pages/Reports";
import ChartOfAccounts from "./pages/ChartOfAccounts";
import Journals from "./pages/Journals";
import Tax from "./pages/Tax";
import Layout from "./components/Layout";

const queryClient = new QueryClient();
const PUBLISHABLE_KEY = "pk_test_d2lsbGluZy1ob3VuZC04Ni5jbGVyay5hY2NvdW50cy5kZXYk";

export default function App() {
  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <QueryClientProvider client={queryClient}>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="/companies" replace />} />
              <Route path="companies" element={<Companies />} />
              <Route path="dashboard/:companyId" element={<Dashboard />} />
              <Route path="transactions/:companyId" element={<Transactions />} />
              <Route path="journals/:companyId" element={<Journals />} />
              <Route path="accounts/:companyId" element={<ChartOfAccounts />} />
              <Route path="reports/:companyId" element={<Reports />} />
              <Route path="tax/:companyId" element={<Tax />} />
            </Route>
          </Routes>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </ClerkProvider>
  );
}
