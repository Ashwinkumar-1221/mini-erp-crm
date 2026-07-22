export type UserRole = 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export type CustomerStatus = 'LEAD' | 'PROSPECT' | 'CUSTOMER' | 'INACTIVE';

export interface FollowUpNote {
  id: string;
  customerId: string;
  content: string;
  followUpDate: string;
  status: 'PENDING' | 'COMPLETED';
  createdById: string;
  createdBy?: { name: string };
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  status: CustomerStatus;
  tags: string;
  createdById: string;
  createdBy?: { name: string; email: string };
  createdAt: string;
  updatedAt: string;
  followUpNotes?: FollowUpNote[];
  salesChallans?: SalesChallan[];
  _count?: {
    followUpNotes: number;
    salesChallans: number;
  };
}

export type ProductStatus = 'ACTIVE' | 'INACTIVE';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  unitPrice: number;
  stockQuantity: number;
  minStockThreshold: number;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export type MovementType = 'IN' | 'OUT' | 'ADJUSTMENT' | 'CHALLAN';

export interface StockMovement {
  id: string;
  productId: string;
  product?: { sku: string; name: string; unitPrice?: number };
  type: MovementType;
  quantity: number;
  referenceId?: string;
  reason: string;
  createdById: string;
  createdBy?: { name: string; role?: string };
  createdAt: string;
}

export type ChallanStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

export interface ChallanItem {
  id?: string;
  productId: string;
  productSku: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface SalesChallan {
  id: string;
  challanNumber: string;
  customerId: string;
  customer?: { name: string; company: string; email?: string; phone?: string; address?: string };
  status: ChallanStatus;
  totalAmount: number;
  notes?: string;
  createdById: string;
  createdBy?: { name: string; email?: string };
  createdAt: string;
  items?: ChallanItem[];
  _count?: { items: number };
}

export interface DashboardStats {
  summary: {
    totalCustomers: number;
    customerStatusMap: Record<CustomerStatus, number>;
    totalProducts: number;
    lowStockCount: number;
    totalRevenue: number;
    challanStatusMap: Record<ChallanStatus, number>;
  };
  chartData: { month: string; revenue: number }[];
  recentMovements: StockMovement[];
  pendingFollowUps: (FollowUpNote & { customer?: { name: string; company: string } })[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
