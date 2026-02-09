import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreditLedgers } from '../hooks/useQueries';
import { PaymentMode } from '../backend';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function ReceiveCreditPaymentScreen() {
  const { customerId } = useParams({ strict: false });
  const navigate = useNavigate();
  const { data: creditLedgers = [] } = useCreditLedgers();
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(PaymentMode.cash);

  const ledger = creditLedgers.find(([id]) => id.toString() === customerId)?.[1];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (amountNum > Number(ledger?.outstanding || 0)) {
      toast.error('Amount exceeds outstanding balance');
      return;
    }

    toast.success('Payment received successfully');
    navigate({ to: `/credit-ledger/${customerId}` });
  };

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
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: `/credit-ledger/${customerId}` })}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Receive Payment</h1>
          <p className="text-muted-foreground">{ledger.customerName}</p>
        </div>
      </div>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Payment Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Customer Name</Label>
              <Input value={ledger.customerName} disabled />
            </div>

            <div className="space-y-2">
              <Label>Outstanding Amount</Label>
              <Input value={`₹${Number(ledger.outstanding).toLocaleString()}`} disabled />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount Received</Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                required
                className="h-12 text-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentMode">Payment Mode</Label>
              <Select value={paymentMode} onValueChange={(value) => setPaymentMode(value as PaymentMode)}>
                <SelectTrigger id="paymentMode" className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={PaymentMode.cash}>Cash</SelectItem>
                  <SelectItem value={PaymentMode.upi}>UPI</SelectItem>
                  <SelectItem value={PaymentMode.card}>Card</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" className="w-full h-12 text-lg bg-green-600 hover:bg-green-700">
              Confirm Payment
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
