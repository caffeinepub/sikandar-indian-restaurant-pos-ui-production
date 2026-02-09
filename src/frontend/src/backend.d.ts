import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CostType {
    name: string;
    typeId: bigint;
    description: string;
    isVisible: boolean;
}
export type Time = bigint;
export interface LineItem {
    total: bigint;
    name: string;
    quantity: bigint;
    price: bigint;
    menuItemId: bigint;
}
export interface Discount {
    discountType: DiscountType;
    amount: bigint;
}
export interface CustomerCreditInfo {
    customerName: string;
    lastCreditUpdate: Time;
    creditBalance: bigint;
    phone: string;
}
export interface CreditLedger {
    customerName: string;
    totalCredit: bigint;
    outstanding: bigint;
    totalPaid: bigint;
    timestamp: Time;
    phone: string;
    creditId: bigint;
}
export interface CashEntry {
    entryType: CashEntryType;
    cashierId: Principal;
    description: string;
    entryId: bigint;
    timestamp: Time;
    amount: bigint;
}
export interface Order {
    customerInfo?: CustomerCreditInfo;
    netTotal: bigint;
    status: OrderStatus;
    lineItems: Array<LineItem>;
    createdBy: Principal;
    orderType: OrderType;
    orderId: bigint;
    timestamp: Time;
    discount?: Discount;
    paymentMode: PaymentMode;
    taxAmount: bigint;
    subtotal: bigint;
}
export interface Transaction {
    transactionType: TransactionType;
    costType?: CostType;
    timestamp: Time;
    amount: bigint;
    transactionId: bigint;
}
export interface InventoryItem {
    name: string;
    unit: string;
    isActive: boolean;
    inventoryId: bigint;
    price: bigint;
    reorderLevel: bigint;
    currentStock: bigint;
}
export interface MenuItem {
    id: bigint;
    subcategory: string;
    cost?: bigint;
    name: string;
    isAvailable: boolean;
    category: string;
    price: bigint;
}
export interface Expense {
    expenseType: ExpenseType;
    expenseId: bigint;
    createdBy: Principal;
    notes: string;
    timestamp: Time;
    paymentMode: PaymentMode;
    amount: bigint;
}
export interface UserProfile {
    posRole: POSRole;
    name: string;
}
export enum CashEntryType {
    opening = "opening",
    closing = "closing",
    inflow = "inflow",
    outflow = "outflow"
}
export enum DiscountType {
    fixed = "fixed",
    percentage = "percentage"
}
export enum ExpenseType {
    fixed = "fixed",
    variable = "variable"
}
export enum OrderStatus {
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed",
    onHold = "onHold"
}
export enum OrderType {
    delivery = "delivery",
    dineIn = "dineIn",
    takeAway = "takeAway"
}
export enum POSRole {
    manager = "manager",
    owner = "owner",
    cashier = "cashier"
}
export enum PaymentMode {
    upi = "upi",
    card = "card",
    cash = "cash",
    credit = "credit",
    split = "split"
}
export enum TransactionType {
    expense = "expense",
    sale = "sale",
    expenseReturn = "expenseReturn",
    transactionReturn = "transactionReturn"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCashEntry(entryType: CashEntryType, amount: bigint, description: string): Promise<CashEntry>;
    addCredit(customerName: string, phone: string, outstanding: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    autoCloseCash(): Promise<void>;
    createCostType(name: string, description: string): Promise<CostType>;
    createExpense(expenseType: ExpenseType, amount: bigint, paymentMode: PaymentMode, notes: string): Promise<Expense>;
    createInventoryItem(name: string, unit: string, reorderLevel: bigint): Promise<InventoryItem>;
    createMenuItem(name: string, category: string, subcategory: string, price: bigint, cost: bigint | null): Promise<MenuItem>;
    createOrder(orderType: OrderType, lineItems: Array<LineItem>, paymentMode: PaymentMode): Promise<Order>;
    createTransaction(transactionType: TransactionType, amount: bigint, costType: CostType | null): Promise<Transaction>;
    getAllCostTypes(): Promise<Array<[bigint, CostType]>>;
    getAllInventoryItems(): Promise<Array<InventoryItem>>;
    getAllMenuItems(): Promise<Array<MenuItem>>;
    getAllOrders(): Promise<Array<Order>>;
    getAllTransactions(): Promise<Array<[bigint, Transaction]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCashEntries(): Promise<Array<CashEntry>>;
    getCostType(typeId: bigint): Promise<CostType | null>;
    getCreditLedgers(): Promise<Array<[bigint, CreditLedger]>>;
    getCustomerCredits(): Promise<Array<[bigint, CustomerCreditInfo]>>;
    getInventoryById(inventoryId: bigint): Promise<InventoryItem | null>;
    getOrdersByStatus(status: OrderStatus): Promise<Array<Order>>;
    getOrdersByTypeByRange(status: OrderStatus, orderType: OrderType, from: bigint, to: bigint): Promise<Array<Order>>;
    getTransaction(transactionId: bigint): Promise<Transaction>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateMenuItem(id: bigint, isAvailable: boolean): Promise<void>;
    updateStock(inventoryId: bigint, quantity: bigint): Promise<void>;
}
