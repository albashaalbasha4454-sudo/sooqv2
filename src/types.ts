/**
 * Core Type Definitions
 */

export * from './types/index';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'staff';
  permissions: string[];
  createdAt: Date;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  minStock: number;
  unitPrice: number;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: any[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  bookingDate: Date;
  deliveryDate: Date;
  isConfidential: boolean;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'failed';
  isConfidential: boolean;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  status: 'pending' | 'approved' | 'paid';
  date: Date;
  isConfidential: boolean;
}

export type TabType = 'home' | 'sooq_alketab' | 'analytics' | string;
export type ModalType = 'task' | 'settings' | 'qa_report' | 'daily_export' | 'case_study' | 'device_sync' | 'trash_bin' | null;

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

export interface AppContextType {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  openModal: (modal: ModalType, data?: any) => void;
  closeModal: () => void;
  currentModal: ModalType;
  modalData: any;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  showNotification: (notification: Notification) => void;
}

export interface DashboardStats {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  totalOrders: number;
  pendingOrders: number;
  inventoryValue: number;
  lowStockItems: number;
}
