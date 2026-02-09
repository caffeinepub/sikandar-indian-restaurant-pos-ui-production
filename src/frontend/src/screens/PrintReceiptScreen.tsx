import { useParams } from '@tanstack/react-router';
import { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function PrintReceiptScreen() {
  const { orderId } = useParams({ strict: false });

  useEffect(() => {
    // Trigger print dialog after component mounts
    const timer = setTimeout(() => {
      window.print();
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-white p-8 print:p-0">
      <Card className="max-w-md mx-auto print:shadow-none print:border-0">
        <CardContent className="p-6 space-y-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Sikandar Restaurant</h1>
            <p className="text-sm text-muted-foreground">Indian Cuisine</p>
          </div>

          <Separator />

          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Bill No:</span>
              <span className="font-semibold">#{orderId}</span>
            </div>
            <div className="flex justify-between">
              <span>Date:</span>
              <span>{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Time:</span>
              <span>{new Date().toLocaleTimeString()}</span>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="text-sm font-semibold">Items</div>
            <div className="text-sm text-muted-foreground">Receipt details will be loaded from order data</div>
          </div>

          <Separator />

          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>₹0</span>
            </div>
            <div className="flex justify-between">
              <span>Tax:</span>
              <span>₹0</span>
            </div>
            <div className="flex justify-between font-bold text-base">
              <span>Total:</span>
              <span>₹0</span>
            </div>
          </div>

          <Separator />

          <div className="text-center text-xs text-muted-foreground">
            <p>Thank you for dining with us!</p>
            <p>Visit again soon</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
