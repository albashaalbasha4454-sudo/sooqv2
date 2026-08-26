/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Sooq Alketab ERP Domain Models & Data Types (2026 Multi-Product Edition)
 * Supports Books, Device Accessories, Stationery, Services & Dynamic Categories
 */

export type UserRole = 'admin' | 'cashier';

export interface ERPUser {
  username: string;
  role: UserRole;
  displayName: string;
  lastLogin: string;
}

// تصنيف المنتج العام (كتب، إكسسوارات، قرطاسية، خدمات، أو أي تصنيف مخصص)
export type ERPProductType = 'book' | 'accessory' | 'stationery' | 'service' | 'general' | string;
export type BookCategory = string;

export interface ERPProduct {
  id: string;
  title: string; // اسم المنتج (عنوان الكتاب أو اسم الإكسسوار)
  type: ERPProductType; // نوع المنتج الأساسي
  category: string; // التصنيف الفرعي (روايات، كابلات، سماعات، تاريخ...)
  categoryNameAr?: string; // التسمية العربية
  
  // الحقول المالية والمخزنية الموحدة
  costPrice: number; // سعر التكلفة/الشراء (مخفي عن الكاشير)
  sellingPrice: number; // سعر البيع المعتمد
  promoPrice?: number; // سعر العرض الترويجي (اختياري)
  stockQuantity: number; // الكمية الحالية في المخزن
  minStockAlert: number; // حد تنبيه اقتراب النفاذ
  isService?: boolean; // هل هو خدمة (كمية غير محدودة)
  
  // الباركود والمعرفات
  barcode?: string; // باركود المنتج (يدوي أو مولد آلياً)
  isbn?: string; // الرقم الدولي (خاص بالكتب)
  
  // حقول خاصة بالكتب (تظهر وتستخدم عند type === 'book')
  author?: string; // المؤلف
  publisher?: string; // دار النشر
  edition?: string; // الطبعة
  
  // حقول خاصة بالإكسسوارات والأجهزة (تظهر وتستخدم عند type === 'accessory')
  brand?: string; // العلامة التجارية (مثل Anker, Apple, Baseus)
  modelNumber?: string; // رقم الموديل/الطراز
  warrantyMonths?: number; // فترة الضمان بالأشهر
  compatibility?: string; // التوافقية (مثل Type-C, iPhone, Universal)
  
  // الوسائط والملاحظات والمورد
  supplierId?: string; // معرف المورد المعتمد
  supplierName?: string; // اسم المورد
  coverImage?: string; // صورة المنتج
  notes?: string; // ملاحظات ومواصفات
  
  // ميزات سلة المحذوفات والاسترجاع
  isDeleted?: boolean; // هل العنصر في سلة المحذوفات
  deletedAt?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: ERPProduct;
  quantity: number;
  customDiscount: number; // خصم مالي مباشر على الصنف
  customPrice?: number;
}

export type OrderSource = 'pos' | 'whatsapp' | 'facebook' | 'instagram' | 'phone' | 'walk_in' | 'website' | 'other';
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface ERPShippingOrder {
  id: string;
  orderNumber: string; // e.g. ORD-2026-001
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  city: string;
  source: OrderSource;
  shippingCompany: string;
  shippingFee: number;
  items: {
    productId: string;
    productTitle: string;
    authorOrBrand?: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    total: number;
    costPrice?: number;
  }[];
  booksTotal: number;
  totalWithShipping: number;
  status: OrderStatus;
  notes?: string;
  isDeleted?: boolean;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
  cashierName: string;
}

export type ReservationStatus = 'active' | 'completed' | 'cancelled' | 'expired';

export interface ERPCustomer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  city?: string;
  defaultShippingFee?: number;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
}

export interface ERPReservation {
  id: string;
  reservationNumber: string; // RES-2026-001
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  city?: string;
  deliveryFee?: number;
  items: {
    productId: string;
    productTitle: string;
    quantity: number;
    unitPrice: number;
  }[];
  totalAmount: number;
  depositAmount: number;
  status: ReservationStatus;
  expiryDate: string; // YYYY-MM-DD
  notes?: string;
  isDeleted?: boolean;
  deletedAt?: string;
  createdAt: string;
  cashierName: string;
}

export type RequestedBookStatus = 'requested' | 'ordered_from_publisher' | 'received' | 'notified' | 'cancelled';

export interface ERPRequestedBook {
  id: string;
  productType?: ERPProductType; // كتاب أو إكسسوار أو صنف مطلوب
  bookTitle: string; // اسم الصنف أو الكتاب
  author?: string;
  customerName: string;
  customerPhone: string;
  urgency: 'normal' | 'urgent';
  publisherTarget?: string;
  status: RequestedBookStatus;
  notes?: string;
  isDeleted?: boolean;
  deletedAt?: string;
  createdAt: string;
  cashierName: string;
}

export type PaymentMethod = 'cash' | 'bank_transfer' | 'card' | 'deferred';

export interface ERPSaleTransaction {
  id: string;
  invoiceNumber: string; // INV-2026-001
  customerName?: string;
  customerPhone?: string;
  items: {
    productId: string;
    productTitle: string;
    authorOrBrand?: string;
    quantity: number;
    unitPrice: number;
    costPrice: number;
    discount: number;
    total: number;
  }[];
  subtotal: number;
  totalDiscount: number;
  finalTotal: number;
  totalCost: number;
  netProfit: number;
  paymentMethod: PaymentMethod;
  accountId: string; // 'cash_vault' or 'bank_account'
  cashierName: string;
  isDeleted?: boolean;
  deletedAt?: string;
  createdAt: string;
}

export interface ERPSupplier {
  id: string;
  name: string; // اسم المورد أو دار النشر أو شركة الإكسسوارات
  categoryType?: string; // تخصص المورد (كتب، إلكترونيات، قرطاسية)
  contactPerson: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
  totalPurchases: number;
  outstandingBalance: number;
  isDeleted?: boolean;
  deletedAt?: string;
  createdAt: string;
}

export type PurchaseInvoiceStatus = 'paid' | 'partial' | 'unpaid';

export interface ERPPurchaseInvoice {
  id: string;
  invoiceNumber: string; // PUR-2026-001
  supplierId: string;
  supplierName: string;
  date: string;
  items: {
    productId: string;
    productTitle: string;
    quantity: number;
    unitCostPrice: number;
    suggestedSellingPrice: number;
    total: number;
  }[];
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: PurchaseInvoiceStatus;
  paymentMethod: PaymentMethod;
  accountId: string;
  notes?: string;
  isDeleted?: boolean;
  deletedAt?: string;
  createdAt: string;
}

export type ExpenseCategory =
  | 'rent'
  | 'salaries'
  | 'electricity_utilities'
  | 'shipping_logistics'
  | 'stationery_packaging'
  | 'marketing_ads'
  | 'maintenance'
  | 'other';

export interface ERPExpense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  accountId: string;
  date: string;
  notes?: string;
  receiptNumber?: string;
  recordedBy: string;
  isDeleted?: boolean;
  deletedAt?: string;
  createdAt: string;
}

export interface ERPAccount {
  id: string;
  nameAr: string;
  nameEn: string;
  type: 'cash' | 'bank';
  balance: number;
  accountNumber?: string;
}

export type ReturnStatus = 'approved' | 'rejected' | 'pending';

export interface ERPReturnRequest {
  id: string;
  returnNumber: string;
  originalInvoiceId?: string;
  customerName: string;
  customerPhone?: string;
  items: {
    productId: string;
    productTitle: string;
    quantity: number;
    refundAmount: number;
    costPrice: number;
  }[];
  totalRefund: number;
  totalCostDeducted: number;
  reason: string;
  status: ReturnStatus;
  date: string;
  accountId: string;
  cashierName: string;
  reviewedBy?: string;
  isDeleted?: boolean;
  deletedAt?: string;
  createdAt: string;
}

export interface SooqAlketabERPState {
  currentUser: ERPUser;
  customers: ERPCustomer[];
  products: ERPProduct[];
  sales: ERPSaleTransaction[];
  orders: ERPShippingOrder[];
  reservations: ERPReservation[];
  requestedBooks: ERPRequestedBook[];
  suppliers: ERPSupplier[];
  purchaseInvoices: ERPPurchaseInvoice[];
  expenses: ERPExpense[];
  accounts: ERPAccount[];
  returns: ERPReturnRequest[];
}
