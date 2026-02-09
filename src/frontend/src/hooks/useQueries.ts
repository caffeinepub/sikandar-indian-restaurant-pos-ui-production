import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import {
  MenuItem,
  Order,
  OrderStatus,
  OrderType,
  LineItem,
  PaymentMode,
  CreditLedger,
  CustomerCreditInfo,
  Expense,
  ExpenseType,
  CashEntry,
  CashEntryType,
  InventoryItem,
  UserProfile,
  POSRole,
} from '../backend';

// Query Keys
export const queryKeys = {
  menuItems: ['menuItems'],
  orders: ['orders'],
  ordersByStatus: (status: OrderStatus) => ['orders', 'status', status],
  creditLedgers: ['creditLedgers'],
  customerCredits: ['customerCredits'],
  expenses: ['expenses'],
  cashEntries: ['cashEntries'],
  inventory: ['inventory'],
  userProfile: ['userProfile'],
};

// Menu Items
export function useMenuItems() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<MenuItem[]>({
    queryKey: queryKeys.menuItems,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllMenuItems();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Orders
export function useOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: queryKeys.orders,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllOrders();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useOrdersByStatus(status: OrderStatus) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: queryKeys.ordersByStatus(status),
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getOrdersByStatus(status);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderType,
      lineItems,
      paymentMode,
    }: {
      orderType: OrderType;
      lineItems: LineItem[];
      paymentMode: PaymentMode;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createOrder(orderType, lineItems, paymentMode);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      queryClient.invalidateQueries({ queryKey: queryKeys.cashEntries });
    },
  });
}

// Credit Management
export function useCreditLedgers() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Array<[bigint, CreditLedger]>>({
    queryKey: queryKeys.creditLedgers,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCreditLedgers();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCustomerCredits() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Array<[bigint, CustomerCreditInfo]>>({
    queryKey: queryKeys.customerCredits,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCustomerCredits();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddCredit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      customerName,
      phone,
      outstanding,
    }: {
      customerName: string;
      phone: string;
      outstanding: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addCredit(customerName, phone, outstanding);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.creditLedgers });
      queryClient.invalidateQueries({ queryKey: queryKeys.customerCredits });
    },
  });
}

// Expenses
export function useExpenses() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Expense[]>({
    queryKey: queryKeys.expenses,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      const allTransactions = await actor.getAllTransactions();
      // Filter for expense transactions only
      return allTransactions
        .filter(([_, t]) => t.transactionType === 'expense')
        .map(([id, _]) => ({
          expenseId: id,
          expenseType: 'variable' as ExpenseType,
          amount: BigInt(0),
          paymentMode: 'cash' as PaymentMode,
          notes: '',
          createdBy: actor as any,
          timestamp: BigInt(Date.now()) * BigInt(1_000_000),
        }));
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateExpense() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      expenseType,
      amount,
      paymentMode,
      notes,
    }: {
      expenseType: ExpenseType;
      amount: bigint;
      paymentMode: PaymentMode;
      notes: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createExpense(expenseType, amount, paymentMode, notes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses });
      queryClient.invalidateQueries({ queryKey: queryKeys.cashEntries });
    },
  });
}

// Petty Cash
export function useCashEntries() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<CashEntry[]>({
    queryKey: queryKeys.cashEntries,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCashEntries();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddCashEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      entryType,
      amount,
      description,
    }: {
      entryType: CashEntryType;
      amount: bigint;
      description: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addCashEntry(entryType, amount, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cashEntries });
    },
  });
}

export function useCloseCash() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.autoCloseCash();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cashEntries });
    },
  });
}

// Inventory
export function useInventory() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<InventoryItem[]>({
    queryKey: queryKeys.inventory,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllInventoryItems();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useUpdateStock() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ inventoryId, quantity }: { inventoryId: bigint; quantity: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateStock(inventoryId, quantity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory });
    },
  });
}

// User Profile
export function useUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfile | null>({
    queryKey: queryKeys.userProfile,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userProfile });
    },
  });
}
