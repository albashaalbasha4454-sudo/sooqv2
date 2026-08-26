/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Sooq Alketab ERP Storage & Multi-Product Seed Data (2026 Edition)
 * Includes Smart De-duplication Merge & Data Normalization
 */

import { SooqAlketabERPState, ERPProduct } from '../types/erpTypes';
import { getTodayString } from './dateUtils';

const ERP_STORAGE_KEY = 'sooq_alketab_erp_2026_v2';
const ERP_USER_STORAGE_KEY = 'sooq_alketab_current_user_2026';

export const initialERPState: SooqAlketabERPState = {
  currentUser: {
    username: 'admin',
    role: 'admin',
    displayName: 'المدير العام (Admin)',
    lastLogin: new Date().toISOString(),
  },
  customers: [],
  products: [
    {
      id: 'book-1',
      title: 'العادات الذرية (Atomic Habits)',
      type: 'book',
      author: 'جيمس كلير',
      category: 'تطوير ذات وإدارة',
      costPrice: 45000,
      sellingPrice: 85000,
      promoPrice: 75000,
      stockQuantity: 42,
      minStockAlert: 10,
      barcode: '9786035003452',
      isbn: '978-6035003452',
      publisher: 'دار التنوير',
      supplierName: 'دار التنوير للنشر',
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'book-2',
      title: 'قواعد العشق الأربعون',
      type: 'book',
      author: 'إليف شفق',
      category: 'روايات وأدب',
      costPrice: 50000,
      sellingPrice: 90000,
      promoPrice: 80000,
      stockQuantity: 18,
      minStockAlert: 5,
      barcode: '9789774558210',
      isbn: '978-9774558210',
      publisher: 'دار الآداب',
      supplierName: 'دار الآداب بيروت',
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'acc-1',
      title: 'شاحن أنكر 65W GaN سريع بثلاثة منافذ',
      type: 'accessory',
      category: 'شواحن وكابلات',
      brand: 'Anker',
      modelNumber: 'A2663',
      compatibility: 'Type-C, iPhone 15/16, Laptops, Android',
      warrantyMonths: 18,
      costPrice: 160000,
      sellingPrice: 245000,
      stockQuantity: 15,
      minStockAlert: 3,
      barcode: '202688910021',
      supplierName: 'شركة التقنية الحديثة للتوزيع',
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'acc-2',
      title: 'كابل بيسوس 100W قماشي مضفر عالي التحمل',
      type: 'accessory',
      category: 'شواحن وكابلات',
      brand: 'Baseus',
      modelNumber: 'CATKLF-GG1',
      compatibility: 'Type-C to Type-C (2 Meter)',
      warrantyMonths: 12,
      costPrice: 40000,
      sellingPrice: 75000,
      stockQuantity: 28,
      minStockAlert: 5,
      barcode: '202688910022',
      supplierName: 'شركة التقنية الحديثة للتوزيع',
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'acc-3',
      title: 'مصباح قراءة LED مرن وقابل للشحن مع 3 درجات إضاءة',
      type: 'accessory',
      category: 'ستاندات وإضاءات قراءة',
      brand: 'Glocusent',
      modelNumber: 'GL-01',
      compatibility: 'مشبك للكتب والأجهزة اللوحية',
      warrantyMonths: 6,
      costPrice: 65000,
      sellingPrice: 110000,
      stockQuantity: 12,
      minStockAlert: 4,
      barcode: '202688910023',
      supplierName: 'مورد الإكسسوارات العامة',
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'book-3',
      title: 'مقدمة ابن خلدون',
      type: 'book',
      author: 'عبد الرحمن ابن خلدون',
      category: 'تاريخ وفلسفة',
      costPrice: 120000,
      sellingPrice: 220000,
      stockQuantity: 6,
      minStockAlert: 3,
      barcode: '9789953258814',
      isbn: '978-9953258814',
      publisher: 'دار الفكر',
      supplierName: 'دار الفكر المعاصر',
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'book-4',
      title: 'الأب الغني والأب الفقير',
      type: 'book',
      author: 'روبرت كيوساكي',
      category: 'تطوير ذات وإدارة',
      costPrice: 40000,
      sellingPrice: 75000,
      stockQuantity: 28,
      minStockAlert: 8,
      barcode: '9786035001236',
      isbn: '978-6035001236',
      publisher: 'مكتبة جرير',
      supplierName: 'دار التنوير للنشر',
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'acc-4',
      title: 'ستاند خشبي مريح للكتب والأجهزة اللوحية مع زوايا قابلة للتعديل',
      type: 'accessory',
      category: 'ستاندات وإضاءات قراءة',
      brand: 'CraftWood',
      costPrice: 55000,
      sellingPrice: 95000,
      stockQuantity: 9,
      minStockAlert: 2,
      barcode: '202688910024',
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  sales: [
    {
      id: 'sale-1',
      invoiceNumber: 'INV-2026-001',
      customerName: 'طارق الأحمد',
      customerPhone: '0944112233',
      items: [
        {
          productId: 'book-1',
          productTitle: 'العادات الذرية (Atomic Habits)',
          authorOrBrand: 'جيمس كلير',
          quantity: 1,
          unitPrice: 85000,
          costPrice: 45000,
          discount: 0,
          total: 85000,
        },
        {
          productId: 'acc-2',
          productTitle: 'كابل بيسوس 100W قماشي',
          authorOrBrand: 'Baseus',
          quantity: 1,
          unitPrice: 75000,
          costPrice: 40000,
          discount: 5000,
          total: 70000,
        },
      ],
      subtotal: 160000,
      totalDiscount: 5000,
      finalTotal: 155000,
      totalCost: 85000,
      netProfit: 70000,
      paymentMethod: 'cash',
      accountId: 'cash_vault',
      cashierName: 'admin',
      isDeleted: false,
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
  ],
  orders: [
    {
      id: 'ord-1',
      orderNumber: 'ORD-2026-001',
      customerName: 'ميساء الحمصي',
      customerPhone: '0988776655',
      customerAddress: 'حي الشعلان، قرب الحديقة',
      city: 'دمشق',
      source: 'whatsapp',
      shippingCompany: 'شركة القدموس للشحن',
      shippingFee: 15000,
      items: [
        {
          productId: 'book-2',
          productTitle: 'قواعد العشق الأربعون',
          quantity: 2,
          unitPrice: 90000,
          discount: 10000,
          total: 170000,
          costPrice: 50000,
        },
        {
          productId: 'acc-3',
          productTitle: 'مصباح قراءة LED مرن',
          quantity: 1,
          unitPrice: 110000,
          discount: 0,
          total: 110000,
          costPrice: 65000,
        },
      ],
      booksTotal: 280000,
      totalWithShipping: 295000,
      status: 'processing',
      notes: 'يرجى التغليف كهدية مع بطاقة إهداء لطيفة',
      cashierName: 'admin',
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  reservations: [
    {
      id: 'res-1',
      reservationNumber: 'RES-2026-001',
      customerName: 'كريم البغدادي',
      customerPhone: '0933221144',
      items: [
        {
          productId: 'book-3',
          productTitle: 'مقدمة ابن خلدون',
          quantity: 1,
          unitPrice: 220000,
        },
      ],
      totalAmount: 220000,
      depositAmount: 50000,
      status: 'active',
      expiryDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      notes: 'سيستلم الطلب يوم الخميس القادم',
      cashierName: 'admin',
      isDeleted: false,
      createdAt: new Date().toISOString(),
    },
  ],
  requestedBooks: [
    {
      id: 'req-1',
      productType: 'book',
      bookTitle: 'تاريخ دمشق لابن عساكر',
      author: 'ابن عساكر',
      customerName: 'د. سامر النجار',
      customerPhone: '0955667788',
      urgency: 'urgent',
      publisherTarget: 'دار الفكر المعاصر',
      status: 'requested',
      notes: 'يبحث عن الطبعة المحققة الفاخرة',
      cashierName: 'admin',
      isDeleted: false,
      createdAt: new Date().toISOString(),
    },
  ],
  suppliers: [
    {
      id: 'sup-1',
      name: 'دار التنوير للنشر والطباعة',
      categoryType: 'كتب ومطبوعات',
      contactPerson: 'الأستاذ وائل العلي',
      phone: '011-3344556',
      email: 'sales@altanweer-books.com',
      address: 'بيروت - الحمراء / دمشق - الحلبوني',
      totalPurchases: 4500000,
      outstandingBalance: 0,
      isDeleted: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sup-2',
      name: 'شركة التقنية الحديثة للتوزيع (إلكترونيات وإكسسوارات)',
      categoryType: 'إلكترونيات وملحقات',
      contactPerson: 'م. فادي شهاب',
      phone: '0933554411',
      email: 'tech-supply@moderntech.sy',
      address: 'دمشق - البحصة / برج دمشق',
      totalPurchases: 3200000,
      outstandingBalance: 150000,
      isDeleted: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sup-3',
      name: 'دار الفكر المعاصر',
      categoryType: 'كتب أكاديمية وتراث',
      contactPerson: 'أ. حسان الكردي',
      phone: '011-2211990',
      address: 'دمشق - الصالحية',
      totalPurchases: 1850000,
      outstandingBalance: 0,
      isDeleted: false,
      createdAt: new Date().toISOString(),
    },
  ],
  purchaseInvoices: [
    {
      id: 'pur-1',
      invoiceNumber: 'PUR-2026-001',
      supplierId: 'sup-2',
      supplierName: 'شركة التقنية الحديثة للتوزيع',
      date: getTodayString(),
      items: [
        {
          productId: 'acc-1',
          productTitle: 'شاحن أنكر 65W GaN',
          quantity: 10,
          unitCostPrice: 160000,
          suggestedSellingPrice: 245000,
          total: 1600000,
        },
      ],
      totalAmount: 1600000,
      paidAmount: 1600000,
      remainingAmount: 0,
      status: 'paid',
      paymentMethod: 'cash',
      accountId: 'cash_vault',
      isDeleted: false,
      createdAt: new Date().toISOString(),
    },
  ],
  expenses: [
    {
      id: 'exp-1',
      title: 'إيجار فرع المكتبة - دفعة شهرية',
      category: 'rent',
      amount: 450000,
      accountId: 'cash_vault',
      date: getTodayString(),
      notes: 'إيجار شهر شباط 2026',
      recordedBy: 'admin',
      isDeleted: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'exp-2',
      title: 'كراتين تغليف وشحن وأكياس لوغو',
      category: 'stationery_packaging',
      amount: 65000,
      accountId: 'cash_vault',
      date: getTodayString(),
      notes: 'شراء 200 كرتونة تغليف مع لاصق أمان',
      recordedBy: 'admin',
      isDeleted: false,
      createdAt: new Date().toISOString(),
    },
  ],
  accounts: [
    {
      id: 'cash_vault',
      nameAr: 'الخزينة النقدية الرئيسية (الكاش)',
      nameEn: 'Main Cash Vault',
      type: 'cash',
      balance: 1850000,
    },
    {
      id: 'bank_account',
      nameAr: 'الحساب البنكي / سيريتل كاش وبيمو',
      nameEn: 'Commercial Bank Account',
      type: 'bank',
      balance: 4210000,
      accountNumber: 'SY-BAM-2026-9988',
    },
  ],
  returns: [],
};

/**
 * دمج ذكي بدون تكرار للبيانات (Smart Deduplication Merge)
 * يقارن بالمعرفات والباركود وأرقام الطلبات والفواتير لمنع تكرار أي سجل عند الاستيراد
 */
export const mergeERPStatesWithoutDuplicates = (
  current: SooqAlketabERPState,
  incoming: Partial<SooqAlketabERPState>
): SooqAlketabERPState => {
  // 1. Products Merge (by ID or Barcode or ISBN)
  const existingProductKeys = new Set(
    current.products.map((p) => p.id).concat(current.products.map((p) => p.barcode || ''))
  );
  const newProducts = [...current.products];

  (incoming.products || []).forEach((incProd) => {
    const isDuplicate =
      existingProductKeys.has(incProd.id) ||
      (incProd.barcode && existingProductKeys.has(incProd.barcode));

    if (!isDuplicate) {
      newProducts.push({
        ...incProd,
        type: incProd.type || 'book',
        isDeleted: incProd.isDeleted || false,
      });
      existingProductKeys.add(incProd.id);
      if (incProd.barcode) existingProductKeys.add(incProd.barcode);
    }
  });

  // 2. Sales Merge (by invoiceNumber or ID)
  const existingSaleKeys = new Set(current.sales.map((s) => s.id).concat(current.sales.map((s) => s.invoiceNumber)));
  const newSales = [...current.sales];
  (incoming.sales || []).forEach((incSale) => {
    if (!existingSaleKeys.has(incSale.id) && !existingSaleKeys.has(incSale.invoiceNumber)) {
      newSales.push(incSale);
      existingSaleKeys.add(incSale.id);
    }
  });

  // 3. Orders Merge (by orderNumber or ID)
  const existingOrderKeys = new Set(current.orders.map((o) => o.id).concat(current.orders.map((o) => o.orderNumber)));
  const newOrders = [...current.orders];
  (incoming.orders || []).forEach((incOrder) => {
    if (!existingOrderKeys.has(incOrder.id) && !existingOrderKeys.has(incOrder.orderNumber)) {
      newOrders.push(incOrder);
      existingOrderKeys.add(incOrder.id);
    }
  });

  // 4. Suppliers Merge (by phone or name or ID)
  const existingSupplierKeys = new Set(
    current.suppliers.map((s) => s.id).concat(current.suppliers.map((s) => s.phone || s.name))
  );
  const newSuppliers = [...current.suppliers];
  (incoming.suppliers || []).forEach((incSup) => {
    if (!existingSupplierKeys.has(incSup.id) && !existingSupplierKeys.has(incSup.name)) {
      newSuppliers.push(incSup);
      existingSupplierKeys.add(incSup.id);
    }
  });

  // 5. Expenses Merge
  const existingExpKeys = new Set(current.expenses.map((e) => e.id));
  const newExpenses = [...current.expenses];
  (incoming.expenses || []).forEach((incExp) => {
    if (!existingExpKeys.has(incExp.id)) {
      newExpenses.push(incExp);
      existingExpKeys.add(incExp.id);
    }
  });

  return {
    ...current,
    products: newProducts,
    sales: newSales,
    orders: newOrders,
    suppliers: newSuppliers,
    expenses: newExpenses,
    purchaseInvoices: [
      ...current.purchaseInvoices,
      ...(incoming.purchaseInvoices || []).filter(
        (pi) => !current.purchaseInvoices.some((c) => c.id === pi.id || c.invoiceNumber === pi.invoiceNumber)
      ),
    ],
    reservations: [
      ...current.reservations,
      ...(incoming.reservations || []).filter(
        (r) => !current.reservations.some((c) => c.id === r.id || c.reservationNumber === r.reservationNumber)
      ),
    ],
    requestedBooks: [
      ...current.requestedBooks,
      ...(incoming.requestedBooks || []).filter((rb) => !current.requestedBooks.some((c) => c.id === rb.id)),
    ],
  };
};

export const loadERPState = (): SooqAlketabERPState => {
  if (typeof window === 'undefined') return initialERPState;
  try {
    const raw = localStorage.getItem(ERP_STORAGE_KEY) || localStorage.getItem('sooq_alketab_erp_2026_v1');
    if (!raw) return initialERPState;
    const parsed = JSON.parse(raw);
    
    // Normalize and migrate products
    const normalizedProducts: ERPProduct[] = (parsed.products || initialERPState.products).map(
      (p: any) => ({
        ...p,
        type: p.type || 'book',
        costPrice: Number(p.costPrice) || 0,
        sellingPrice: Number(p.sellingPrice) || 0,
        stockQuantity: Number(p.stockQuantity) || 0,
        minStockAlert: Number(p.minStockAlert) || 2,
        isDeleted: !!p.isDeleted,
      })
    );

    return {
      ...initialERPState,
      ...parsed,
      customers: parsed.customers || initialERPState.customers,
      products: normalizedProducts,
      sales: parsed.sales || initialERPState.sales,
      orders: parsed.orders || initialERPState.orders,
      reservations: parsed.reservations || initialERPState.reservations,
      requestedBooks: parsed.requestedBooks || initialERPState.requestedBooks,
      suppliers: parsed.suppliers || initialERPState.suppliers,
      purchaseInvoices: parsed.purchaseInvoices || initialERPState.purchaseInvoices,
      expenses: parsed.expenses || initialERPState.expenses,
      accounts: parsed.accounts || initialERPState.accounts,
      returns: parsed.returns || initialERPState.returns,
      currentUser: parsed.currentUser || initialERPState.currentUser,
    };
  } catch (e) {
    console.error('Failed to load ERP state, fallback to defaults', e);
    return initialERPState;
  }
};

export const saveERPState = (state: SooqAlketabERPState): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ERP_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save ERP state to localStorage', e);
  }
};
