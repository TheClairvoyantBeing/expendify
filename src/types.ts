export interface ReceiptItem {
  id: string;
  name: string;
  price: number;
  confidence?: number;
}

export interface ReceiptData {
  id: string;
  storeName: string;
  date: string;
  time: string;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  total: number;
  rawText?: string;
  imageUrl?: string;
  status: 'scanned' | 'manual';
}

export enum AppScreen {
  SCAN = 'scan',
  VERIFY = 'verify',
  HISTORY = 'history',
  SETTINGS = 'settings'
}
