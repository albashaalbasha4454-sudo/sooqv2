/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Unified Data Export/Import & Smart Deduplication Verification Engine (2026 Edition)
 * Covers: ERP (Products, Sales, Orders, Expenses, Suppliers, Accounts) & AppState (Tasks, Habits, Daily Reflections, Notes, Clients, Pages, Projects)
 */

import { AppState, Task, Habit, Note, DailyReflection, ClientProfile, BusinessPage } from '../types';
import {
  SooqAlketabERPState,
  ERPProduct,
  ERPSaleTransaction,
  ERPShippingOrder,
  ERPExpense,
  ERPSupplier,
  ERPPurchaseInvoice,
  ERPReservation,
  ERPRequestedBook,
} from '../types/erpTypes';
import { loadERPState, saveERPState, initialERPState } from './erpStorage';
import { loadAppState, saveAppState, defaultAppState } from './storage';
import { downloadFile } from './exportUtils';

export interface UnifiedBackupBundle {
  _format: 'sooq_alketab_unified_backup_2026';
  version: string;
  exportTimestamp: string;
  exportDateFormatted: string;
  deviceInfo: string;
  statsSummary: {
    productsCount: number;
    salesCount: number;
    ordersCount: number;
    expensesCount: number;
    suppliersCount: number;
    purchaseInvoicesCount: number;
    reservationsCount: number;
    tasksCount: number;
    habitsCount: number;
    journalNotesCount: number;
    dailyReflectionsCount: number;
    clientsCount: number;
    pagesCount: number;
    projectsCount: number;
    decisionsCount: number;
    caseStudiesCount: number;
  };
  erpState: SooqAlketabERPState;
  appState: AppState;
}

export interface EntityVerificationStat {
  id: string;
  labelAr: string;
  labelEn: string;
  iconName: string;
  category: 'erp' | 'planner' | 'business';
  fileCount: number;
  currentCount: number;
  newCount: number;
  duplicateCount: number;
  sampleNewTitles: string[];
}

export interface BackupInspectionResult {
  isValid: boolean;
  format: string;
  version: string;
  exportDate?: string;
  deviceInfo?: string;
  errorMessage?: string;
  totalIncomingRecords: number;
  totalNewRecordsToAdd: number;
  totalExistingDuplicates: number;
  stats: EntityVerificationStat[];
  extractedAppState?: AppState;
  extractedERPState?: SooqAlketabERPState;
  rawParsedObject: any;
}

/**
 * Generates and downloads the full Unified Backup JSON file
 */
export const exportUnifiedBackupJSON = (appState: AppState, erpState: SooqAlketabERPState): UnifiedBackupBundle => {
  const now = new Date();
  const bundle: UnifiedBackupBundle = {
    _format: 'sooq_alketab_unified_backup_2026',
    version: '2026.3',
    exportTimestamp: now.toISOString(),
    exportDateFormatted: now.toLocaleString('ar-SY', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }),
    deviceInfo: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown Browser',
    statsSummary: {
      productsCount: (erpState.products || []).filter((p) => !p.isDeleted).length,
      salesCount: (erpState.sales || []).filter((s) => !s.isDeleted).length,
      ordersCount: (erpState.orders || []).filter((o) => !o.isDeleted).length,
      expensesCount: (erpState.expenses || []).filter((e) => !e.isDeleted).length,
      suppliersCount: (erpState.suppliers || []).filter((s) => !s.isDeleted).length,
      purchaseInvoicesCount: (erpState.purchaseInvoices || []).filter((pi) => !pi.isDeleted).length,
      reservationsCount: (erpState.reservations || []).filter((r) => !r.isDeleted).length,
      tasksCount: (appState.tasks || []).filter((t) => !(t as any).isDeleted).length,
      habitsCount: (appState.habits || []).length,
      journalNotesCount: (appState.notes || []).length,
      dailyReflectionsCount: Object.keys(appState.dailyReflections || {}).length,
      clientsCount: (appState.clients || []).filter((c) => !(c as any).isDeleted).length,
      pagesCount: (appState.businessPages || []).length,
      projectsCount: (appState.projects || []).length,
      decisionsCount: (appState.decisions || []).length,
      caseStudiesCount: (appState.caseStudies || []).length,
    },
    erpState,
    appState,
  };

  const jsonStr = JSON.stringify(bundle, null, 2);
  const dateStr = now.toISOString().split('T')[0];
  downloadFile(jsonStr, `sooqalketab_unified_backup_${dateStr}.json`, 'application/json;charset=utf-8;');

  return bundle;
};

/**
 * Inspects, parses, and audits an incoming JSON backup against the current device's database
 */
export const inspectBackupPayload = (
  rawInput: string | object,
  currentAppState: AppState,
  currentERPState: SooqAlketabERPState
): BackupInspectionResult => {
  try {
    let parsed: any;
    if (typeof rawInput === 'string') {
      parsed = JSON.parse(rawInput.trim());
    } else {
      parsed = rawInput;
    }

    if (!parsed || typeof parsed !== 'object') {
      return {
        isValid: false,
        format: 'unknown',
        version: '0.0',
        errorMessage: 'الملف ليس بتنسيق JSON صالح أو يحتوي على بيانات فارغة',
        totalIncomingRecords: 0,
        totalNewRecordsToAdd: 0,
        totalExistingDuplicates: 0,
        stats: [],
        rawParsedObject: parsed,
      };
    }

    // Extract ERP state
    const incomingERP: SooqAlketabERPState = parsed.erpState
      ? parsed.erpState
      : parsed.products || parsed.sales || parsed.orders
      ? parsed
      : initialERPState;

    // Extract App state
    const incomingApp: AppState = parsed.appState
      ? parsed.appState
      : parsed.tasks || parsed.habits || parsed.dailyReflections || parsed.notes
      ? parsed
      : currentAppState;

    const stats: EntityVerificationStat[] = [];
    let totalIncoming = 0;
    let totalNew = 0;
    let totalDuplicates = 0;

    // 1. ERP Products Verification
    const inProducts = incomingERP.products || [];
    const curProductKeys = new Set(
      currentERPState.products.map((p) => p.id).concat(currentERPState.products.map((p) => p.barcode || ''))
    );
    const newProducts = inProducts.filter(
      (p) => !curProductKeys.has(p.id) && (!p.barcode || !curProductKeys.has(p.barcode))
    );
    const dupProductsCount = inProducts.length - newProducts.length;
    stats.push({
      id: 'products',
      labelAr: 'المنتجات والمخزون (كتب وإكسسوارات)',
      labelEn: 'Products & Inventory',
      iconName: 'Package',
      category: 'erp',
      fileCount: inProducts.length,
      currentCount: currentERPState.products.length,
      newCount: newProducts.length,
      duplicateCount: dupProductsCount,
      sampleNewTitles: newProducts.slice(0, 3).map((p) => p.title),
    });
    totalIncoming += inProducts.length;
    totalNew += newProducts.length;
    totalDuplicates += dupProductsCount;

    // 2. Sales Invoices
    const inSales = incomingERP.sales || [];
    const curSaleKeys = new Set(
      currentERPState.sales.map((s) => s.id).concat(currentERPState.sales.map((s) => s.invoiceNumber || ''))
    );
    const newSales = inSales.filter(
      (s) => !curSaleKeys.has(s.id) && (!s.invoiceNumber || !curSaleKeys.has(s.invoiceNumber))
    );
    stats.push({
      id: 'sales',
      labelAr: 'فواتير المبيعات ونقاط البيع (POS)',
      labelEn: 'Sales & POS Invoices',
      iconName: 'Receipt',
      category: 'erp',
      fileCount: inSales.length,
      currentCount: currentERPState.sales.length,
      newCount: newSales.length,
      duplicateCount: inSales.length - newSales.length,
      sampleNewTitles: newSales.slice(0, 3).map((s) => s.invoiceNumber || s.id),
    });
    totalIncoming += inSales.length;
    totalNew += newSales.length;
    totalDuplicates += inSales.length - newSales.length;

    // 3. Shipping Orders
    const inOrders = incomingERP.orders || [];
    const curOrderKeys = new Set(
      currentERPState.orders.map((o) => o.id).concat(currentERPState.orders.map((o) => o.orderNumber || ''))
    );
    const newOrders = inOrders.filter(
      (o) => !curOrderKeys.has(o.id) && (!o.orderNumber || !curOrderKeys.has(o.orderNumber))
    );
    stats.push({
      id: 'orders',
      labelAr: 'طلبات الشحن والمحافظات',
      labelEn: 'Shipping Orders',
      iconName: 'ShoppingBag',
      category: 'erp',
      fileCount: inOrders.length,
      currentCount: currentERPState.orders.length,
      newCount: newOrders.length,
      duplicateCount: inOrders.length - newOrders.length,
      sampleNewTitles: newOrders.slice(0, 3).map((o) => `${o.orderNumber} (${o.customerName})`),
    });
    totalIncoming += inOrders.length;
    totalNew += newOrders.length;
    totalDuplicates += inOrders.length - newOrders.length;

    // 4. Expenses
    const inExpenses = incomingERP.expenses || [];
    const curExpKeys = new Set(currentERPState.expenses.map((e) => e.id));
    const newExpenses = inExpenses.filter((e) => !curExpKeys.has(e.id));
    stats.push({
      id: 'expenses',
      labelAr: 'سجلات المصروفات والنفقات',
      labelEn: 'Expenses',
      iconName: 'DollarSign',
      category: 'erp',
      fileCount: inExpenses.length,
      currentCount: currentERPState.expenses.length,
      newCount: newExpenses.length,
      duplicateCount: inExpenses.length - newExpenses.length,
      sampleNewTitles: newExpenses.slice(0, 3).map((e) => e.title),
    });
    totalIncoming += inExpenses.length;
    totalNew += newExpenses.length;
    totalDuplicates += inExpenses.length - newExpenses.length;

    // 5. Suppliers
    const inSuppliers = incomingERP.suppliers || [];
    const curSupKeys = new Set(
      currentERPState.suppliers.map((s) => s.id).concat(currentERPState.suppliers.map((s) => s.name || ''))
    );
    const newSuppliers = inSuppliers.filter((s) => !curSupKeys.has(s.id) && !curSupKeys.has(s.name));
    stats.push({
      id: 'suppliers',
      labelAr: 'دليل الموردين ودور النشر',
      labelEn: 'Suppliers & Publishers',
      iconName: 'Truck',
      category: 'erp',
      fileCount: inSuppliers.length,
      currentCount: currentERPState.suppliers.length,
      newCount: newSuppliers.length,
      duplicateCount: inSuppliers.length - newSuppliers.length,
      sampleNewTitles: newSuppliers.slice(0, 3).map((s) => s.name),
    });
    totalIncoming += inSuppliers.length;
    totalNew += newSuppliers.length;
    totalDuplicates += inSuppliers.length - newSuppliers.length;

    // 6. Tasks
    const inTasks = incomingApp.tasks || [];
    const curTaskKeys = new Set(currentAppState.tasks.map((t) => t.id));
    const newTasks = inTasks.filter((t) => !curTaskKeys.has(t.id));
    stats.push({
      id: 'tasks',
      labelAr: 'المهام اليومية وقوائم الإنجاز',
      labelEn: 'Daily Tasks',
      iconName: 'CheckSquare',
      category: 'planner',
      fileCount: inTasks.length,
      currentCount: currentAppState.tasks.length,
      newCount: newTasks.length,
      duplicateCount: inTasks.length - newTasks.length,
      sampleNewTitles: newTasks.slice(0, 3).map((t) => t.title),
    });
    totalIncoming += inTasks.length;
    totalNew += newTasks.length;
    totalDuplicates += inTasks.length - newTasks.length;

    // 7. Habits & Routines
    const inHabits = incomingApp.habits || [];
    const curHabitKeys = new Set(currentAppState.habits.map((h) => h.id));
    const newHabits = inHabits.filter((h) => !curHabitKeys.has(h.id));
    stats.push({
      id: 'habits',
      labelAr: 'العادات اليومية وسجلات الالتزام',
      labelEn: 'Habits & Streaks',
      iconName: 'Sparkles',
      category: 'planner',
      fileCount: inHabits.length,
      currentCount: currentAppState.habits.length,
      newCount: newHabits.length,
      duplicateCount: inHabits.length - newHabits.length,
      sampleNewTitles: newHabits.slice(0, 3).map((h) => h.titleAr || h.titleEn),
    });
    totalIncoming += inHabits.length;
    totalNew += newHabits.length;
    totalDuplicates += inHabits.length - newHabits.length;

    // 8. Daily Reflections & Morning Scratchpad
    const inReflections = incomingApp.dailyReflections || {};
    const inReflectDates = Object.keys(inReflections);
    const curReflectDates = new Set(Object.keys(currentAppState.dailyReflections || {}));
    const newReflectDates = inReflectDates.filter((d) => !curReflectDates.has(d));
    stats.push({
      id: 'reflections',
      labelAr: 'تأملات الصباح واليوميات الذهنية',
      labelEn: 'Morning Reflections & Journal',
      iconName: 'SunMedium',
      category: 'planner',
      fileCount: inReflectDates.length,
      currentCount: curReflectDates.size,
      newCount: newReflectDates.length,
      duplicateCount: inReflectDates.length - newReflectDates.length,
      sampleNewTitles: newReflectDates.slice(0, 3).map((d) => `تأمل يوم ${d}`),
    });
    totalIncoming += inReflectDates.length;
    totalNew += newReflectDates.length;
    totalDuplicates += inReflectDates.length - newReflectDates.length;

    // 9. Notes & Journal Scratchpads
    const inNotes = incomingApp.notes || [];
    const curNoteKeys = new Set(currentAppState.notes.map((n) => n.id));
    const newNotes = inNotes.filter((n) => !curNoteKeys.has(n.id));
    stats.push({
      id: 'notes',
      labelAr: 'دفتر الملاحظات والأفكار السريعة',
      labelEn: 'Notes & Ideas',
      iconName: 'FileText',
      category: 'planner',
      fileCount: inNotes.length,
      currentCount: currentAppState.notes.length,
      newCount: newNotes.length,
      duplicateCount: inNotes.length - newNotes.length,
      sampleNewTitles: newNotes.slice(0, 3).map((n) => n.title),
    });
    totalIncoming += inNotes.length;
    totalNew += newNotes.length;
    totalDuplicates += inNotes.length - newNotes.length;

    // 10. Clients
    const inClients = incomingApp.clients || [];
    const curClientKeys = new Set(currentAppState.clients.map((c) => c.id));
    const newClients = inClients.filter((c) => !curClientKeys.has(c.id));
    stats.push({
      id: 'clients',
      labelAr: 'ملفات العملاء وحقائب العمل (Kits)',
      labelEn: 'Client Profiles & Kits',
      iconName: 'Users',
      category: 'business',
      fileCount: inClients.length,
      currentCount: currentAppState.clients.length,
      newCount: newClients.length,
      duplicateCount: inClients.length - newClients.length,
      sampleNewTitles: newClients.slice(0, 3).map((c) => c.nameAr || c.name),
    });
    totalIncoming += inClients.length;
    totalNew += newClients.length;
    totalDuplicates += inClients.length - newClients.length;

    return {
      isValid: true,
      format: parsed._format || 'custom_json',
      version: parsed.version || '2026.x',
      exportDate: parsed.exportTimestamp || parsed.exportDateFormatted,
      deviceInfo: parsed.deviceInfo,
      totalIncomingRecords: totalIncoming,
      totalNewRecordsToAdd: totalNew,
      totalExistingDuplicates: totalDuplicates,
      stats,
      extractedAppState: incomingApp,
      extractedERPState: incomingERP,
      rawParsedObject: parsed,
    };
  } catch (err: any) {
    return {
      isValid: false,
      format: 'unknown',
      version: '0.0',
      errorMessage: 'تعذر تحليل الملف: ' + (err?.message || 'تنسيق غير متطابق'),
      totalIncomingRecords: 0,
      totalNewRecordsToAdd: 0,
      totalExistingDuplicates: 0,
      stats: [],
      rawParsedObject: null,
    };
  }
};

/**
 * Performs deep, smart deduplication merge across all entities (ERP + Planner)
 */
export const performSmartDeduplicationMerge = (
  currentAppState: AppState,
  currentERPState: SooqAlketabERPState,
  incomingAppState: Partial<AppState>,
  incomingERPState: Partial<SooqAlketabERPState>
): { mergedAppState: AppState; mergedERPState: SooqAlketabERPState } => {
  // 1. ERP State Deduplication Merge
  // Products
  const existingProductKeys = new Set(
    currentERPState.products.map((p) => p.id).concat(currentERPState.products.map((p) => p.barcode || ''))
  );
  const mergedProducts = [...currentERPState.products];
  (incomingERPState.products || []).forEach((incProd) => {
    const isDup =
      existingProductKeys.has(incProd.id) ||
      (incProd.barcode && existingProductKeys.has(incProd.barcode));
    if (!isDup) {
      mergedProducts.push({
        ...incProd,
        type: incProd.type || 'book',
        isDeleted: incProd.isDeleted || false,
      });
      existingProductKeys.add(incProd.id);
      if (incProd.barcode) existingProductKeys.add(incProd.barcode);
    }
  });

  // Sales
  const existingSaleKeys = new Set(
    currentERPState.sales.map((s) => s.id).concat(currentERPState.sales.map((s) => s.invoiceNumber || ''))
  );
  const mergedSales = [...currentERPState.sales];
  (incomingERPState.sales || []).forEach((incSale) => {
    if (!existingSaleKeys.has(incSale.id) && !existingSaleKeys.has(incSale.invoiceNumber)) {
      mergedSales.push(incSale);
      existingSaleKeys.add(incSale.id);
    }
  });

  // Orders
  const existingOrderKeys = new Set(
    currentERPState.orders.map((o) => o.id).concat(currentERPState.orders.map((o) => o.orderNumber || ''))
  );
  const mergedOrders = [...currentERPState.orders];
  (incomingERPState.orders || []).forEach((incOrder) => {
    if (!existingOrderKeys.has(incOrder.id) && !existingOrderKeys.has(incOrder.orderNumber)) {
      mergedOrders.push(incOrder);
      existingOrderKeys.add(incOrder.id);
    }
  });

  // Suppliers
  const existingSupplierKeys = new Set(
    currentERPState.suppliers.map((s) => s.id).concat(currentERPState.suppliers.map((s) => s.name || ''))
  );
  const mergedSuppliers = [...currentERPState.suppliers];
  (incomingERPState.suppliers || []).forEach((incSup) => {
    if (!existingSupplierKeys.has(incSup.id) && !existingSupplierKeys.has(incSup.name)) {
      mergedSuppliers.push(incSup);
      existingSupplierKeys.add(incSup.id);
    }
  });

  // Expenses
  const existingExpKeys = new Set(currentERPState.expenses.map((e) => e.id));
  const mergedExpenses = [...currentERPState.expenses];
  (incomingERPState.expenses || []).forEach((incExp) => {
    if (!existingExpKeys.has(incExp.id)) {
      mergedExpenses.push(incExp);
      existingExpKeys.add(incExp.id);
    }
  });

  // Purchase Invoices
  const existingPurKeys = new Set(
    currentERPState.purchaseInvoices.map((pi) => pi.id).concat(currentERPState.purchaseInvoices.map((pi) => pi.invoiceNumber || ''))
  );
  const mergedPurchaseInvoices = [...currentERPState.purchaseInvoices];
  (incomingERPState.purchaseInvoices || []).forEach((incPur) => {
    if (!existingPurKeys.has(incPur.id) && !existingPurKeys.has(incPur.invoiceNumber)) {
      mergedPurchaseInvoices.push(incPur);
      existingPurKeys.add(incPur.id);
    }
  });

  // Reservations
  const existingResKeys = new Set(
    currentERPState.reservations.map((r) => r.id).concat(currentERPState.reservations.map((r) => r.reservationNumber || ''))
  );
  const mergedReservations = [...currentERPState.reservations];
  (incomingERPState.reservations || []).forEach((incRes) => {
    if (!existingResKeys.has(incRes.id) && !existingResKeys.has(incRes.reservationNumber)) {
      mergedReservations.push(incRes);
      existingResKeys.add(incRes.id);
    }
  });

  // Requested Books
  const existingReqKeys = new Set(currentERPState.requestedBooks.map((rb) => rb.id));
  const mergedRequestedBooks = [...currentERPState.requestedBooks];
  (incomingERPState.requestedBooks || []).forEach((incReq) => {
    if (!existingReqKeys.has(incReq.id)) {
      mergedRequestedBooks.push(incReq);
      existingReqKeys.add(incReq.id);
    }
  });

  const mergedERPState: SooqAlketabERPState = {
    ...currentERPState,
    products: mergedProducts,
    sales: mergedSales,
    orders: mergedOrders,
    expenses: mergedExpenses,
    suppliers: mergedSuppliers,
    purchaseInvoices: mergedPurchaseInvoices,
    reservations: mergedReservations,
    requestedBooks: mergedRequestedBooks,
  };

  // 2. AppState Deduplication Merge
  // Tasks
  const existingTaskIds = new Set(currentAppState.tasks.map((t) => t.id));
  const mergedTasks = [...currentAppState.tasks];
  (incomingAppState.tasks || []).forEach((incTask) => {
    if (!existingTaskIds.has(incTask.id)) {
      mergedTasks.push(incTask);
      existingTaskIds.add(incTask.id);
    }
  });

  // Habits (Merge historical streaks dictionary)
  const existingHabitsMap = new Map(currentAppState.habits.map((h) => [h.id, h]));
  (incomingAppState.habits || []).forEach((incHabit) => {
    if (existingHabitsMap.has(incHabit.id)) {
      const existing = existingHabitsMap.get(incHabit.id)!;
      const combinedHistory = { ...(existing.history || {}), ...(incHabit.history || {}) };
      existingHabitsMap.set(incHabit.id, {
        ...existing,
        history: combinedHistory,
        streak: Math.max(existing.streak || 0, incHabit.streak || 0),
        bestStreak: Math.max(existing.bestStreak || 0, incHabit.bestStreak || 0),
      });
    } else {
      existingHabitsMap.set(incHabit.id, incHabit);
    }
  });
  const mergedHabits = Array.from(existingHabitsMap.values());

  // Daily Reflections (Merge date by date)
  const mergedReflections: Record<string, DailyReflection> = {
    ...(currentAppState.dailyReflections || {}),
  };
  Object.entries(incomingAppState.dailyReflections || {}).forEach(([dateKey, incReflect]) => {
    if (mergedReflections[dateKey]) {
      const existing = mergedReflections[dateKey];
      mergedReflections[dateKey] = {
        ...existing,
        highlights: existing.highlights || incReflect.highlights || '',
        improvements: existing.improvements || incReflect.improvements || '',
        gratitude: existing.gratitude || incReflect.gratitude || '',
        morningScratchpad: existing.morningScratchpad || incReflect.morningScratchpad || '',
        waterGlasses: Math.max(existing.waterGlasses || 0, incReflect.waterGlasses || 0),
        energyLevel: Math.max(existing.energyLevel || 0, incReflect.energyLevel || 0),
      };
    } else {
      mergedReflections[dateKey] = incReflect;
    }
  });

  // Notes
  const existingNoteIds = new Set(currentAppState.notes.map((n) => n.id));
  const mergedNotes = [...currentAppState.notes];
  (incomingAppState.notes || []).forEach((incNote) => {
    if (!existingNoteIds.has(incNote.id)) {
      mergedNotes.push(incNote);
      existingNoteIds.add(incNote.id);
    }
  });

  // Clients
  const existingClientIds = new Set(currentAppState.clients.map((c) => c.id));
  const mergedClients = [...currentAppState.clients];
  (incomingAppState.clients || []).forEach((incClient) => {
    if (!existingClientIds.has(incClient.id)) {
      mergedClients.push(incClient);
      existingClientIds.add(incClient.id);
    }
  });

  // Business Pages
  const existingPageIds = new Set(currentAppState.businessPages.map((p) => p.id));
  const mergedPages = [...currentAppState.businessPages];
  (incomingAppState.businessPages || []).forEach((incPage) => {
    if (!existingPageIds.has(incPage.id)) {
      mergedPages.push(incPage);
      existingPageIds.add(incPage.id);
    }
  });

  // Content Posts
  const existingPostIds = new Set(currentAppState.contentPosts.map((p) => p.id));
  const mergedPosts = [...currentAppState.contentPosts];
  (incomingAppState.contentPosts || []).forEach((incPost) => {
    if (!existingPostIds.has(incPost.id)) {
      mergedPosts.push(incPost);
      existingPostIds.add(incPost.id);
    }
  });

  // Projects
  const existingProjectIds = new Set(currentAppState.projects.map((p) => p.id));
  const mergedProjects = [...currentAppState.projects];
  (incomingAppState.projects || []).forEach((incProj) => {
    if (!existingProjectIds.has(incProj.id)) {
      mergedProjects.push(incProj);
      existingProjectIds.add(incProj.id);
    }
  });

  // Decisions
  const existingDecisionIds = new Set(currentAppState.decisions.map((d) => d.id));
  const mergedDecisions = [...currentAppState.decisions];
  (incomingAppState.decisions || []).forEach((incDec) => {
    if (!existingDecisionIds.has(incDec.id)) {
      mergedDecisions.push(incDec);
      existingDecisionIds.add(incDec.id);
    }
  });

  // Case Studies
  const existingCaseStudyIds = new Set(currentAppState.caseStudies.map((cs) => cs.id));
  const mergedCaseStudies = [...currentAppState.caseStudies];
  (incomingAppState.caseStudies || []).forEach((incCS) => {
    if (!existingCaseStudyIds.has(incCS.id)) {
      mergedCaseStudies.push(incCS);
      existingCaseStudyIds.add(incCS.id);
    }
  });

  const mergedAppState: AppState = {
    ...currentAppState,
    tasks: mergedTasks,
    habits: mergedHabits,
    dailyReflections: mergedReflections,
    notes: mergedNotes,
    clients: mergedClients,
    businessPages: mergedPages,
    contentPosts: mergedPosts,
    projects: mergedProjects,
    decisions: mergedDecisions,
    caseStudies: mergedCaseStudies,
  };

  return { mergedAppState, mergedERPState };
};
