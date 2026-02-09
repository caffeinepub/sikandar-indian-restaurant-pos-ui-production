import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useOrders, useExpenses, useCashEntries, useCreditLedgers } from '../hooks/useQueries';
import { DollarSign, CreditCard, TrendingUp, AlertCircle } from 'lucide-react';
import { useMemo } from 'react';

export default function DashboardScreen() {
  const { data: orders = [] } = useOrders();
  const { data: cashEntries = [] } = useCashEntries();
  const { data: creditLedgers = [] } = useCreditLedgers();

  const today = new Date().setHours(0, 0, 0, 0);

  const metrics = useMemo(() => {
    const todayOrders = orders.filter((order) => {
      const orderDate = new Date(Number(order.timestamp) / 1_000_000).setHours(0, 0, 0, 0);
      return orderDate === today && order.status === 'completed';
    });

    const totalSales = todayOrders.reduce((sum, order) => sum + Number(order.netTotal), 0);

    const cashSales = todayOrders
      .filter((order) => order.paymentMode === 'cash')
      .reduce((sum, order) => sum + Number(order.netTotal), 0);

    const creditSales = todayOrders
      .filter((order) => order.paymentMode === 'credit')
      .reduce((sum, order) => sum + Number(order.netTotal), 0);

    const totalOutstanding = creditLedgers.reduce((sum, [_, ledger]) => sum + Number(ledger.outstanding), 0);

    const todayCashEntries = cashEntries.filter((entry) => {
      const entryDate = new Date(Number(entry.timestamp) / 1_000_000).setHours(0, 0, 0, 0);
      return entryDate === today;
    });

    const cashBalance = todayCashEntries.reduce((sum, entry) => {
      if (entry.entryType === 'inflow' || entry.entryType === 'opening') {
        return sum + Number(entry.amount);
      } else if (entry.entryType === 'outflow') {
        return sum - Number(entry.amount);
      }
      return sum;
    }, 0);

    return {
      totalSales,
      cashSales,
      creditSales,
      totalOutstanding,
      cashBalance,
      orderCount: todayOrders.length,
    };
  }, [orders, cashEntries, creditLedgers, today]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Today's Overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{metrics.totalSales.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{metrics.orderCount} orders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Cash Balance</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₹{metrics.cashBalance.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Cash sales: ₹{metrics.cashSales.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Credit Outstanding</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">₹{metrics.totalOutstanding.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Today's credit: ₹{metrics.creditSales.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Expenses Today</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹0</div>
            <p className="text-xs text-muted-foreground">No expenses recorded</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sales by Payment Mode</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Cash</span>
                <span className="text-sm font-bold text-green-600">₹{metrics.cashSales.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Credit (Due)</span>
                <span className="text-sm font-bold text-red-600">₹{metrics.creditSales.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total Orders</span>
                <span className="text-sm font-bold">{metrics.orderCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Average Order Value</span>
                <span className="text-sm font-bold">
                  ₹{metrics.orderCount > 0 ? Math.round(metrics.totalSales / metrics.orderCount) : 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
