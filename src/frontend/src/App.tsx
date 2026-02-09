import { RouterProvider, createRouter, createRoute, createRootRoute, redirect, Outlet } from '@tanstack/react-router';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import LoginScreen from './screens/LoginScreen';
import POSSalesScreen from './screens/POSSalesScreen';
import DashboardScreen from './screens/DashboardScreen';
import CreditLedgerScreen from './screens/CreditLedgerScreen';
import CreditCustomerDetailScreen from './screens/CreditCustomerDetailScreen';
import ReceiveCreditPaymentScreen from './screens/ReceiveCreditPaymentScreen';
import ExpenseEntryScreen from './screens/ExpenseEntryScreen';
import PettyCashScreen from './screens/PettyCashScreen';
import InventoryScreen from './screens/InventoryScreen';
import ProfitLossScreen from './screens/ProfitLossScreen';
import PrintReceiptScreen from './screens/PrintReceiptScreen';
import AppShell from './components/layout/AppShell';

function RootComponent() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <AppShell /> : <LoginScreen />;
}

const rootRoute = createRootRoute({
  component: RootComponent,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginScreen,
});

const posRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: POSSalesScreen,
  beforeLoad: ({ context }: any) => {
    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: DashboardScreen,
  beforeLoad: ({ context }: any) => {
    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const creditLedgerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/credit-ledger',
  component: CreditLedgerScreen,
  beforeLoad: ({ context }: any) => {
    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const creditCustomerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/credit-ledger/$customerId',
  component: CreditCustomerDetailScreen,
  beforeLoad: ({ context }: any) => {
    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const receiveCreditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/receive-payment/$customerId',
  component: ReceiveCreditPaymentScreen,
  beforeLoad: ({ context }: any) => {
    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const expenseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/expenses',
  component: ExpenseEntryScreen,
  beforeLoad: ({ context }: any) => {
    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const pettyCashRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/petty-cash',
  component: PettyCashScreen,
  beforeLoad: ({ context }: any) => {
    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const inventoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/inventory',
  component: InventoryScreen,
  beforeLoad: ({ context }: any) => {
    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const profitLossRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profit-loss',
  component: ProfitLossScreen,
  beforeLoad: ({ context }: any) => {
    if (!context?.auth?.isAuthenticated || context?.auth?.userProfile?.posRole !== 'owner') {
      throw redirect({ to: '/dashboard' });
    }
  },
});

const printReceiptRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/print/$orderId',
  component: PrintReceiptScreen,
  beforeLoad: ({ context }: any) => {
    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  posRoute,
  dashboardRoute,
  creditLedgerRoute,
  creditCustomerRoute,
  receiveCreditRoute,
  expenseRoute,
  pettyCashRoute,
  inventoryRoute,
  profitLossRoute,
  printReceiptRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}
