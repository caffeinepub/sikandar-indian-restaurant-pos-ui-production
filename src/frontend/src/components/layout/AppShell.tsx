import { Outlet, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useAuth } from '../../auth/AuthProvider';
import {
  LayoutDashboard,
  ShoppingCart,
  CreditCard,
  DollarSign,
  Package,
  Wallet,
  TrendingUp,
  LogOut,
  Menu,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useState } from 'react';

export default function AppShell() {
  const { userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { icon: ShoppingCart, label: 'POS', path: '/', roles: ['cashier', 'manager', 'owner'] },
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', roles: ['manager', 'owner'] },
    { icon: CreditCard, label: 'Credit Ledger', path: '/credit-ledger', roles: ['cashier', 'manager', 'owner'] },
    { icon: DollarSign, label: 'Expenses', path: '/expenses', roles: ['manager', 'owner'] },
    { icon: Wallet, label: 'Petty Cash', path: '/petty-cash', roles: ['cashier', 'manager', 'owner'] },
    { icon: Package, label: 'Inventory', path: '/inventory', roles: ['manager', 'owner'] },
    { icon: TrendingUp, label: 'P&L', path: '/profit-loss', roles: ['owner'] },
  ];

  const filteredNavItems = navItems.filter((item) => item.roles.includes(userProfile?.posRole || 'cashier'));

  const handleLogout = () => {
    logout();
    navigate({ to: '/login' });
  };

  const NavContent = () => (
    <>
      {filteredNavItems.map((item) => (
        <Button
          key={item.path}
          variant="ghost"
          className="w-full justify-start text-base h-12"
          onClick={() => {
            navigate({ to: item.path });
            setMobileMenuOpen(false);
          }}
        >
          <item.icon className="h-5 w-5 mr-3" />
          {item.label}
        </Button>
      ))}
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="flex items-center justify-between px-4 h-16">
          <div className="flex items-center gap-4">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64">
                <div className="flex flex-col gap-2 mt-8">
                  <NavContent />
                </div>
              </SheetContent>
            </Sheet>

            <h1 className="text-xl font-bold">Sikandar Restaurant</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-sm">
              <div className="font-medium">{userProfile?.name}</div>
              <div className="text-xs text-muted-foreground capitalize">{userProfile?.posRole}</div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex border-t px-4 gap-2 py-2">
          {filteredNavItems.map((item) => (
            <Button
              key={item.path}
              variant="ghost"
              className="gap-2"
              onClick={() => navigate({ to: item.path })}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-4rem)]">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t bg-card py-4 text-center text-sm text-muted-foreground">
        © 2026. Built with ❤️ using{' '}
        <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="underline">
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
