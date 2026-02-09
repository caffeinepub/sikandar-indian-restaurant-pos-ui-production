import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useOrders, useCreditLedgers } from '../hooks/useQueries';
import { Separator } from '@/components/ui/separator';
import { useMemo } from 'react';

export default function ProfitLossScreen() {
  const { data: orders = [] } = useOrders();
  const { data: creditLedgers = [] } = useCreditLedgers();

  const today = new Date().setHours(0, 0, 0, 0);

  const metrics = useMemo(() => {
    const todayOrders = orders.filter((order) => {
      const orderDate = new Date(Number(order.timestamp) / 1_000_000).setHours(0, 0, 0, 0);
      return orderDate === today && order.status === 'completed';
    });

    const revenue = todayOrders.reduce((sum, order) => sum + Number(order.netTotal), 0);
    const expenses = 0; // Would come from expense records
    const netProfit = revenue - expenses;

    const totalOutstanding = creditLedgers.reduce((sum, [_, ledger]) => sum + Number(ledger.outstanding), 0);

    return {
      revenue,
      expenses,
      netProfit,
      totalOutstanding,
    };
  }, [orders, creditLedgers, today]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Profit & Loss</h1>
        <p className="text-muted-foreground">Financial overview (Owner only)</p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Today's P&L Statement</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-lg">
              <span className="font-medium">Revenue</span>
              <span className="font-bold">₹{metrics.revenue.toLocaleString()}</span>
            </div>

            <div className="flex items-center justify-between text-lg">
              <span className="font-medium">Expenses</span>
              <span className="font-bold text-red-600">₹{metrics.expenses.toLocaleString()}</span>
            </div>

            <Separator />

            <div className="flex items-center justify-between text-2xl">
              <span className="font-bold">Net Profit</span>
              <span className={`font-bold ${metrics.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ₹{metrics.netProfit.toLocaleString()}
              </span>
            </div>
          </div>

          <Separator />

          <div className="bg-muted p-4 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-2">Informational Only</div>
            <div className="flex items-center justify-between">
              <span className="font-medium">Outstanding Credit (Not included in profit)</span>
              <span className="font-bold text-red-600">₹{metrics.totalOutstanding.toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
