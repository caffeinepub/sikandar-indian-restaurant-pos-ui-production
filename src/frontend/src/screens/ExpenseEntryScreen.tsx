import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateExpense } from '../hooks/useQueries';
import { ExpenseType, PaymentMode } from '../backend';
import { toast } from 'sonner';

export default function ExpenseEntryScreen() {
  const [expenseType, setExpenseType] = useState<ExpenseType>(ExpenseType.variable);
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(PaymentMode.cash);
  const [notes, setNotes] = useState('');
  const createExpense = useCreateExpense();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      await createExpense.mutateAsync({
        expenseType,
        amount: BigInt(Math.round(amountNum)),
        paymentMode,
        notes,
      });

      toast.success('Expense recorded successfully');
      setAmount('');
      setNotes('');
    } catch (error) {
      toast.error('Failed to record expense');
      console.error(error);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Expense Entry</h1>
        <p className="text-muted-foreground">Record business expenses</p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>New Expense</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expenseType">Expense Type</Label>
                <Select value={expenseType} onValueChange={(value) => setExpenseType(value as ExpenseType)}>
                  <SelectTrigger id="expenseType" className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ExpenseType.fixed}>Fixed</SelectItem>
                    <SelectItem value={ExpenseType.variable}>Variable</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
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

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Enter expense details"
                rows={4}
              />
            </div>

            <Button type="submit" className="w-full h-12 text-lg" disabled={createExpense.isPending}>
              {createExpense.isPending ? 'Recording...' : 'Record Expense'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
