import { useParams, useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCreditLedgers } from '../hooks/useQueries';
import { ArrowLeft, DollarSign } from 'lucide-react';

export default function CreditCustomerDetailScreen() {
  const { customerId } = useParams({ strict: false });
  const navigate = useNavigate();
  const { data: creditLedgers = [] } = useCreditLedgers();

  const ledger = creditLedgers.find(([id]) => id.toString() === customerId)?.[1];

  if (!ledger) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Customer not found</p>
          <Button onClick={() => navigate({ to: '/credit-ledger' })} className="mt-4">
            Back to Ledger
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: '/credit-ledger' })}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{ledger.customerName}</h1>
          <p className="text-muted-foreground">{ledger.phone}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Credit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{Number(ledger.totalCredit).toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₹{Number(ledger.totalPaid).toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">₹{Number(ledger.outstanding).toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Transaction History</CardTitle>
          <Button onClick={() => navigate({ to: `/receive-payment/${customerId}` })}>
            <DollarSign className="h-4 w-4 mr-2" />
            Receive Payment
          </Button>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            Transaction history will be displayed here
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
