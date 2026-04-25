export interface Product {
  id?: string;
  name: string;
  barcode: string;
  category: string;
  salePrice: number;
  costPrice: number;
  currentStock: number;
  createdAt: number;
  updatedAt: number;
}

export interface SaleItem {
  productId: string;
  name: string;
  quantity: number;
  salePrice: number;
  total: number;
}

export interface Sale {
  id?: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'dinheiro' | 'pix' | 'debito' | 'credito' | 'cartao';
  timestamp: number;
  userId: string;
}

export interface StoreSettings {
  name: string;
  document: string;
  phone: string;
  address: string;
  logo?: string;
  terminalName: string;
  receiptHeader: string;
  receiptFooter: string;
  printerName?: string;
}

export interface LicenseInfo {
  key: string;
  activated: boolean;
  expiryDate?: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: 'admin' | 'operator';
}
