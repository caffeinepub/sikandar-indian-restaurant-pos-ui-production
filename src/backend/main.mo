import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Custom user profile with POS role
  public type POSRole = {
    #cashier;
    #manager;
    #owner;
  };

  public type UserProfile = {
    name : Text;
    posRole : POSRole;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile management (required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Helper function to check POS role
  private func hasPOSRole(caller : Principal, requiredRole : POSRole) : Bool {
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) {
        switch (requiredRole, profile.posRole) {
          case (#cashier, #cashier) { true };
          case (#cashier, #manager) { true };
          case (#cashier, #owner) { true };
          case (#manager, #manager) { true };
          case (#manager, #owner) { true };
          case (#owner, #owner) { true };
          case (_, _) { false };
        };
      };
    };
  };

  public type MenuItem = {
    id : Nat;
    name : Text;
    category : Text;
    subcategory : Text;
    price : Nat;
    cost : ?Nat;
    isAvailable : Bool;
  };

  public type LineItem = {
    menuItemId : Nat;
    name : Text;
    quantity : Nat;
    price : Nat;
    total : Nat;
  };

  public type OrderStatus = {
    #pending;
    #completed;
    #cancelled;
    #onHold;
  };

  public type OrderType = {
    #dineIn;
    #takeAway;
    #delivery;
  };

  public type PaymentMode = {
    #cash;
    #upi;
    #card;
    #split;
    #credit;
  };

  public type DiscountType = {
    #percentage;
    #fixed;
  };

  public type Discount = {
    discountType : DiscountType;
    amount : Nat;
  };

  public type Order = {
    orderId : Nat;
    status : OrderStatus;
    orderType : OrderType;
    lineItems : [LineItem];
    subtotal : Nat;
    discount : ?Discount;
    taxAmount : Nat;
    netTotal : Nat;
    paymentMode : PaymentMode;
    customerInfo : ?CustomerCreditInfo;
    createdBy : Principal;
    timestamp : Time.Time;
  };

  public type Payment = {
    paymentId : Nat;
    orderId : Nat;
    paymentMode : PaymentMode;
    amountPaid : Nat;
    paymentTimestamp : Time.Time;
  };

  public type CustomerCreditInfo = {
    customerName : Text;
    phone : Text;
    creditBalance : Nat;
    lastCreditUpdate : Time.Time;
  };

  public type CreditLedger = {
    creditId : Nat;
    customerName : Text;
    phone : Text;
    totalCredit : Nat;
    totalPaid : Nat;
    outstanding : Nat;
    timestamp : Time.Time;
  };

  public type ExpenseType = {
    #fixed;
    #variable;
  };

  public type Expense = {
    expenseId : Nat;
    expenseType : ExpenseType;
    amount : Nat;
    paymentMode : PaymentMode;
    notes : Text;
    createdBy : Principal;
    timestamp : Time.Time;
  };

  public type CashEntryType = {
    #opening;
    #inflow;
    #outflow;
    #closing;
  };

  public type CashEntry = {
    entryId : Nat;
    entryType : CashEntryType;
    amount : Nat;
    description : Text;
    cashierId : Principal;
    timestamp : Time.Time;
  };

  public type InventoryItem = {
    inventoryId : Nat;
    name : Text;
    unit : Text;
    currentStock : Nat;
    reorderLevel : Nat;
    price : Nat;
    isActive : Bool;
  };

  public type DailyReport = {
    date : Int;
    totalSales : Nat;
    cashSales : Nat;
    upiSales : Nat;
    cardSales : Nat;
    creditSales : Nat;
    expenses : Nat;
    cashInHand : Nat;
    outstandingCredit : Nat;
  };

  public type CostType = {
    typeId : Nat;
    name : Text;
    description : Text;
    isVisible : Bool;
  };

  public type TransactionType = {
    #sale;
    #transactionReturn;
    #expense;
    #expenseReturn;
  };

  public type Transaction = {
    transactionId : Nat;
    transactionType : TransactionType;
    amount : Nat;
    costType : ?CostType;
    timestamp : Time.Time;
  };

  let menuItems = Map.empty<Nat, MenuItem>();
  let orders = Map.empty<Nat, Order>();
  let payments = Map.empty<Nat, Payment>();
  let customerCredits = Map.empty<Nat, CustomerCreditInfo>();
  let creditLedgers = Map.empty<Nat, CreditLedger>();
  let expenses = Map.empty<Nat, Expense>();
  let cashEntries = Map.empty<Nat, CashEntry>();
  let inventory = Map.empty<Nat, InventoryItem>();
  let dailyReports = Map.empty<Int, DailyReport>();
  let costTypes = Map.empty<Nat, CostType>();
  let transactions = Map.empty<Nat, Transaction>();

  var nextMenuItemId = 1;
  var nextOrderId = 1;
  var nextPaymentId = 1;
  var nextCreditId = 1;
  var nextExpenseId = 1;
  var nextCashEntryId = 1;
  var nextInventoryId = 1;
  var nextCostTypeId = 1;
  var nextTransactionId = 1;

  module MenuItem {
    public func compareByName(a : MenuItem, b : MenuItem) : Order.Order {
      Text.compare(a.name, b.name);
    };
  };

  // Menu Management - Manager/Owner only
  public shared ({ caller }) func createMenuItem(name : Text, category : Text, subcategory : Text, price : Nat, cost : ?Nat) : async MenuItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can create menu items");
    };

    let menuItem : MenuItem = {
      id = nextMenuItemId;
      name;
      category;
      subcategory;
      price;
      cost;
      isAvailable = true;
    };

    menuItems.add(nextMenuItemId, menuItem);
    nextMenuItemId += 1;
    menuItem;
  };

  public shared ({ caller }) func updateMenuItem(id : Nat, isAvailable : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can update menu items");
    };

    switch (menuItems.get(id)) {
      case (null) { Runtime.trap("Menu item not found") };
      case (?menuItem) {
        let updatedItem : MenuItem = {
          menuItem with
          isAvailable
        };
        menuItems.add(id, updatedItem);
      };
    };
  };

  // Order Management - Cashier and above
  public shared ({ caller }) func createOrder(orderType : OrderType, lineItems : [LineItem], paymentMode : PaymentMode) : async Order {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #cashier)) {
      Runtime.trap("Unauthorized: Only cashiers, managers, and owners can create orders");
    };

    let order : Order = {
      orderId = nextOrderId;
      status = #pending;
      orderType;
      lineItems;
      subtotal = 0;
      discount = null;
      taxAmount = 0;
      netTotal = 0;
      paymentMode;
      customerInfo = null;
      createdBy = caller;
      timestamp = Time.now();
    };

    orders.add(nextOrderId, order);
    nextOrderId += 1;
    order;
  };

  // Credit Management - Cashier and above
  public shared ({ caller }) func addCredit(customerName : Text, phone : Text, outstanding : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #cashier)) {
      Runtime.trap("Unauthorized: Only cashiers, managers, and owners can add credit");
    };

    let customerInfo : CustomerCreditInfo = {
      customerName;
      phone;
      creditBalance = outstanding;
      lastCreditUpdate = Time.now();
    };

    let creditLedger : CreditLedger = {
      creditId = nextCreditId;
      customerName;
      phone;
      totalCredit = outstanding;
      totalPaid = 0;
      outstanding;
      timestamp = Time.now();
    };

    customerCredits.add(nextCreditId, customerInfo);
    creditLedgers.add(nextCreditId, creditLedger);

    nextCreditId += 1;
  };

  // Expense Management - Manager/Owner only
  public shared ({ caller }) func createExpense(expenseType : ExpenseType, amount : Nat, paymentMode : PaymentMode, notes : Text) : async Expense {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can create expenses");
    };

    let expense : Expense = {
      expenseId = nextExpenseId;
      expenseType;
      amount;
      paymentMode;
      notes;
      createdBy = caller;
      timestamp = Time.now();
    };

    expenses.add(nextExpenseId, expense);
    nextExpenseId += 1;
    expense;
  };

  // Petty Cash Management - Cashier and above
  public shared ({ caller }) func addCashEntry(entryType : CashEntryType, amount : Nat, description : Text) : async CashEntry {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #cashier)) {
      Runtime.trap("Unauthorized: Only cashiers, managers, and owners can add cash entries");
    };

    let cashEntry : CashEntry = {
      entryId = nextCashEntryId;
      entryType;
      amount;
      description;
      cashierId = caller;
      timestamp = Time.now();
    };

    cashEntries.add(nextCashEntryId, cashEntry);
    nextCashEntryId += 1;
    cashEntry;
  };

  // Inventory Management - Manager/Owner only
  public shared ({ caller }) func createInventoryItem(name : Text, unit : Text, reorderLevel : Nat) : async InventoryItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can create inventory items");
    };

    let inventoryItem : InventoryItem = {
      inventoryId = nextInventoryId;
      name;
      unit;
      currentStock = 0;
      reorderLevel;
      price = 0;
      isActive = true;
    };

    inventory.add(nextInventoryId, inventoryItem);
    nextInventoryId += 1;
    inventoryItem;
  };

  public shared ({ caller }) func updateStock(inventoryId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can update stock");
    };

    switch (inventory.get(inventoryId)) {
      case (null) { Runtime.trap("Inventory item not found") };
      case (?inventoryItem) {
        let updatedItem : InventoryItem = {
          inventoryItem with
          currentStock = quantity;
        };
        inventory.add(inventoryId, updatedItem);
      };
    };
  };

  // Cash Close - Cashier and above
  public shared ({ caller }) func autoCloseCash() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #cashier)) {
      Runtime.trap("Unauthorized: Only cashiers, managers, and owners can close cash");
    };

    let today = Time.now() / (24 * 60 * 60 * 1_000_000_000);
    var totalCash = 0;

    for (cashEntry in cashEntries.values()) {
      if (cashEntry.entryType == #inflow and (cashEntry.timestamp / (24 * 60 * 60 * 1_000_000_000)) == today) {
        totalCash += cashEntry.amount;
      } else if (cashEntry.entryType == #outflow and (cashEntry.timestamp / (24 * 60 * 60 * 1_000_000_000)) == today) {
        totalCash -= cashEntry.amount;
      };
    };

    let closingEntry : CashEntry = {
      entryId = nextCashEntryId;
      entryType = #closing;
      amount = totalCash;
      description = "Auto closing";
      cashierId = caller;
      timestamp = Time.now();
    };

    cashEntries.add(nextCashEntryId, closingEntry);
    nextCashEntryId += 1;
  };

  // Query functions - Cashier and above can view operational data
  public query ({ caller }) func getAllMenuItems() : async [MenuItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #cashier)) {
      Runtime.trap("Unauthorized: Only cashiers, managers, and owners can view menu items");
    };
    menuItems.values().toArray().sort(MenuItem.compareByName);
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #cashier)) {
      Runtime.trap("Unauthorized: Only cashiers, managers, and owners can view orders");
    };
    orders.values().toArray();
  };

  public query ({ caller }) func getOrdersByStatus(status : OrderStatus) : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #cashier)) {
      Runtime.trap("Unauthorized: Only cashiers, managers, and owners can view orders");
    };
    orders.values().toArray().filter(
      func(order) { order.status == status }
    );
  };

  public query ({ caller }) func getOrdersByTypeByRange(status : OrderStatus, orderType : OrderType, from : Int, to : Int) : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can view filtered orders");
    };
    orders.values().toArray().filter(
      func(order) {
        order.status == status
        and order.orderType == orderType
        and order.timestamp >= from
        and order.timestamp <= to
      }
    );
  };

  public query ({ caller }) func getCashEntries() : async [CashEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #cashier)) {
      Runtime.trap("Unauthorized: Only cashiers, managers, and owners can view cash entries");
    };
    cashEntries.values().toArray();
  };

  public query ({ caller }) func getAllInventoryItems() : async [InventoryItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can view inventory");
    };
    inventory.values().toArray().filter(
      func(inventoryItem) { inventoryItem.isActive }
    );
  };

  public query ({ caller }) func getInventoryById(inventoryId : Nat) : async ?InventoryItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can view inventory");
    };
    inventory.get(inventoryId);
  };

  public query ({ caller }) func getCustomerCredits() : async [(Nat, CustomerCreditInfo)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #cashier)) {
      Runtime.trap("Unauthorized: Only cashiers, managers, and owners can view customer credits");
    };
    customerCredits.toArray();
  };

  public query ({ caller }) func getCreditLedgers() : async [(Nat, CreditLedger)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #cashier)) {
      Runtime.trap("Unauthorized: Only cashiers, managers, and owners can view credit ledgers");
    };
    creditLedgers.toArray();
  };

  // Cost Type Management - Manager/Owner only
  public shared ({ caller }) func createCostType(name : Text, description : Text) : async CostType {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can create cost types");
    };

    let costType : CostType = {
      typeId = nextCostTypeId;
      name;
      description;
      isVisible = true;
    };

    costTypes.add(nextCostTypeId, costType);
    nextCostTypeId += 1;
    costType;
  };

  // Transaction Management - Manager/Owner only
  public shared ({ caller }) func createTransaction(transactionType : TransactionType, amount : Nat, costType : ?CostType) : async Transaction {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can create transactions");
    };

    let transaction : Transaction = {
      transactionId = nextTransactionId;
      transactionType;
      amount;
      costType;
      timestamp = Time.now();
    };

    transactions.add(nextTransactionId, transaction);
    nextTransactionId += 1;
    transaction;
  };

  // Financial Reporting - Manager/Owner only
  public query ({ caller }) func getAllCostTypes() : async [(Nat, CostType)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can view cost types");
    };
    costTypes.toArray();
  };

  public query ({ caller }) func getCostType(typeId : Nat) : async ?CostType {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #manager)) {
      Runtime.trap("Unauthorized: Only managers and owners can view cost types");
    };
    costTypes.get(typeId);
  };

  // P&L Reporting - Owner only
  public query ({ caller }) func getAllTransactions() : async [(Nat, Transaction)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #owner)) {
      Runtime.trap("Unauthorized: Only owners can view all transactions for P&L");
    };
    transactions.toArray();
  };

  public query ({ caller }) func getTransaction(transactionId : Nat) : async Transaction {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Authentication required");
    };
    if (not hasPOSRole(caller, #owner)) {
      Runtime.trap("Unauthorized: Only owners can view transaction details for P&L");
    };
    switch (transactions.get(transactionId)) {
      case (null) { Runtime.trap("No transaction with ID " # transactionId.toText() # " found.") };
      case (?transaction) { transaction };
    };
  };
};
