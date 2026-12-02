export type PaymentMethod = 'Cash' | 'bKash' | 'Nagad' | 'Bank';
export type Transaction = { id:string; title:string; person:string; date:string; dateKey:string; amount:number; type:'sale'|'expense'; paymentMethod:PaymentMethod };
export type Product = { name: string; category: string; qty: number; costPrice: number; sellingPrice: number; velocity: 'fast'|'slow' };
export type CustomerDue = { name:string; area:string; since:string; amount:number };

export const BDT = (amount: number) => "৳" + amount.toLocaleString("en-BD");

export const cashflow = [
  { day: 'Sat', sales: 15400, expenses: 6200 }, { day: 'Sun', sales: 11200, expenses: 4800 },
  { day: 'Mon', sales: 19800, expenses: 8500 }, { day: 'Tue', sales: 17600, expenses: 7100 },
  { day: 'Wed', sales: 22100, expenses: 9200 }, { day: 'Thu', sales: 18400, expenses: 4650 },
  { day: 'Fri', sales: 24600, expenses: 10300 },
];

export const initialTransactions: Transaction[] = [
  { id:'txn-1', title:'Panjabi · 2 items', person:'Rahim Store', date:'Nov 30, 10:42 AM', dateKey:'2026-11-30', amount:4200, type:'sale', paymentMethod:'Cash' },
  { id:'txn-2', title:'Fabric supply', person:'Islampur Textiles', date:'Nov 30, 9:15 AM', dateKey:'2026-11-30', amount:6800, type:'expense', paymentMethod:'Bank' },
  { id:'txn-3', title:'Cotton saree', person:'Nusrat Jahan', date:'Nov 29, 4:20 PM', dateKey:'2026-11-29', amount:5600, type:'sale', paymentMethod:'bKash' },
  { id:'txn-4', title:'Shop rent', person:'Maya Boutique', date:'Nov 29, 11:30 AM', dateKey:'2026-11-29', amount:4000, type:'expense', paymentMethod:'Nagad' },
];

export const initialProducts: Product[] = [
  { name: 'Embroidered Panjabi', category: 'Menswear', qty: 28, costPrice: 1850, sellingPrice: 2450, velocity: 'fast' },
  { name: 'Cotton Saree', category: 'Sarees', qty: 18, costPrice: 2900, sellingPrice: 3800, velocity: 'fast' },
  { name: 'Silk Dupatta', category: 'Accessories', qty: 8, costPrice: 560, sellingPrice: 850, velocity: 'slow' },
  { name: 'Linen Kurta', category: 'Menswear', qty: 24, costPrice: 1250, sellingPrice: 1750, velocity: 'fast' },
  { name: 'Handmade Potli Bag', category: 'Accessories', qty: 50, costPrice: 780, sellingPrice: 1200, velocity: 'slow' },
];

export const dues:CustomerDue[] = [
  { name: 'Rahim Store', area: 'Mirpur 10, Dhaka', since: '12 days', amount: 12500 },
  { name: 'Nusrat Jahan', area: 'Dhanmondi, Dhaka', since: '8 days', amount: 8400 },
  { name: 'Karim Fashion House', area: 'New Market, Dhaka', since: '21 days', amount: 11800 },
];
