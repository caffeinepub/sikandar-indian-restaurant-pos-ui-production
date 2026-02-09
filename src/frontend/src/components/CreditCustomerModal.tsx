import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle } from 'lucide-react';

interface CreditCustomerModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (customerName: string, phone: string) => void;
  amount: number;
}

export default function CreditCustomerModal({ open, onClose, onConfirm, amount }: CreditCustomerModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customerName.trim() && phone.trim()) {
      onConfirm(customerName.trim(), phone.trim());
      setCustomerName('');
      setPhone('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Credit Customer Details</DialogTitle>
          <DialogDescription>This amount will be marked as DUE</DialogDescription>
        </DialogHeader>

        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-red-900 dark:text-red-100">Amount Due</div>
            <div className="text-2xl font-bold text-red-600">₹{amount.toLocaleString()}</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customerName">Customer Name *</Label>
            <Input
              id="customerName"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter customer name"
              required
              className="h-12 text-lg"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Mobile Number *</Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter mobile number"
              required
              className="h-12 text-lg"
            />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 h-12">
              Cancel
            </Button>
            <Button type="submit" className="flex-1 h-12 bg-red-600 hover:bg-red-700">
              Confirm Credit
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
