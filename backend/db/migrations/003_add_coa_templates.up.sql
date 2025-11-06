-- Insert default Chart of Accounts templates
-- These will be used when creating a new company

-- Function to create default COA for a company
CREATE OR REPLACE FUNCTION create_default_coa(p_company_id UUID, p_sector sector_type)
RETURNS void AS $$
BEGIN
  -- Cash and Bank
  INSERT INTO account (company_id, code, name, type) VALUES
    (p_company_id, '1101', 'Kas', 'ASSET'),
    (p_company_id, '1102', 'Bank', 'ASSET');
  
  -- Receivables
  INSERT INTO account (company_id, code, name, type) VALUES
    (p_company_id, '1103', 'Piutang Usaha', 'ASSET');
  
  -- Inventory
  INSERT INTO account (company_id, code, name, type) VALUES
    (p_company_id, '1104', 'Persediaan Barang Dagang', 'ASSET');
  
  -- Prepaid
  INSERT INTO account (company_id, code, name, type) VALUES
    (p_company_id, '1105', 'Uang Muka / Biaya Dibayar Dimuka', 'ASSET');
  
  -- Sector-specific inventory accounts
  IF p_sector = 'KULINER' THEN
    INSERT INTO account (company_id, code, name, type) VALUES
      (p_company_id, '1106', 'Bahan Baku', 'ASSET');
  ELSIF p_sector = 'KONVEKSI' THEN
    INSERT INTO account (company_id, code, name, type) VALUES
      (p_company_id, '1106', 'Bahan Baku Kain', 'ASSET'),
      (p_company_id, '1107', 'Barang Dalam Proses', 'ASSET');
  END IF;
  
  -- Fixed Assets
  INSERT INTO account (company_id, code, name, type) VALUES
    (p_company_id, '1501', 'Peralatan', 'ASSET'),
    (p_company_id, '1502', 'Akumulasi Penyusutan - Peralatan', 'CONTRA');
  
  -- Liabilities
  INSERT INTO account (company_id, code, name, type) VALUES
    (p_company_id, '2101', 'Utang Usaha', 'LIABILITY'),
    (p_company_id, '2102', 'Utang Pajak', 'LIABILITY');
  
  -- Equity
  INSERT INTO account (company_id, code, name, type) VALUES
    (p_company_id, '3101', 'Modal', 'EQUITY'),
    (p_company_id, '3201', 'Laba Ditahan', 'EQUITY');
  
  -- Revenue
  INSERT INTO account (company_id, code, name, type) VALUES
    (p_company_id, '4101', 'Penjualan', 'REVENUE'),
    (p_company_id, '4201', 'Pendapatan Jasa', 'REVENUE');
  
  -- COGS
  INSERT INTO account (company_id, code, name, type) VALUES
    (p_company_id, '5101', 'Harga Pokok Penjualan', 'COGS');
  
  -- Sector-specific COGS
  IF p_sector = 'KULINER' THEN
    INSERT INTO account (company_id, code, name, type) VALUES
      (p_company_id, '5102', 'HPP Bahan Baku', 'COGS');
  ELSIF p_sector = 'KONVEKSI' THEN
    INSERT INTO account (company_id, code, name, type) VALUES
      (p_company_id, '5103', 'HPP Produksi', 'COGS');
  END IF;
  
  -- Operating Expenses
  INSERT INTO account (company_id, code, name, type) VALUES
    (p_company_id, '6101', 'Beban Gaji', 'EXPENSE'),
    (p_company_id, '6102', 'Beban Sewa', 'EXPENSE'),
    (p_company_id, '6103', 'Beban Listrik/Air/Internet', 'EXPENSE'),
    (p_company_id, '6104', 'Beban Penyusutan', 'EXPENSE'),
    (p_company_id, '6105', 'Beban Lainnya', 'EXPENSE');
  
  -- Sector-specific expenses
  IF p_sector = 'KULINER' THEN
    INSERT INTO account (company_id, code, name, type) VALUES
      (p_company_id, '6106', 'Beban Pengantaran', 'EXPENSE');
  END IF;
END;
$$ LANGUAGE plpgsql;
