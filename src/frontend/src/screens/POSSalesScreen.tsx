import { useState, useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useMenuItems, useCreateOrder, useAddCredit } from '../hooks/useQueries';
import { LineItem, OrderType, PaymentMode, MenuItem } from '../backend';
import { Search, Plus, Minus, Trash2, Printer, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import CreditCustomerModal from '../components/CreditCustomerModal';

interface CartItem extends LineItem {
  menuItem: MenuItem;
}

export default function POSSalesScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>(OrderType.dineIn);
  const [showCreditModal, setShowCreditModal] = useState(false);
  const { data: menuItems = [], isLoading } = useMenuItems();
  const createOrder = useCreateOrder();
  const addCredit = useAddCredit();
  const navigate = useNavigate();

  const categories = useMemo(() => {
    const cats = new Set(menuItems.map((item) => item.category));
    return Array.from(cats);
  }, [menuItems]);

  const [activeCategory, setActiveCategory] = useState('FOOD');

  const subcategories = useMemo(() => {
    const subs = new Set(
      menuItems.filter((item) => item.category === activeCategory).map((item) => item.subcategory)
    );
    return Array.from(subs);
  }, [menuItems, activeCategory]);

  const [activeSubcategory, setActiveSubcategory] = useState('');

  const filteredItems = useMemo(() => {
    let items = menuItems.filter((item) => item.isAvailable);

    if (activeCategory) {
      items = items.filter((item) => item.category === activeCategory);
    }

    if (activeSubcategory) {
      items = items.filter((item) => item.subcategory === activeSubcategory);
    }

    if (searchQuery) {
      items = items.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    return items;
  }, [menuItems, activeCategory, activeSubcategory, searchQuery]);

  const addToCart = (menuItem: MenuItem) => {
    const existingItem = cart.find((item) => item.menuItemId === menuItem.id);

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.menuItemId === menuItem.id
            ? {
                ...item,
                quantity: item.quantity + BigInt(1),
                total: (item.quantity + BigInt(1)) * item.price,
              }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          menuItemId: menuItem.id,
          name: menuItem.name,
          quantity: BigInt(1),
          price: menuItem.price,
          total: menuItem.price,
          menuItem,
        },
      ]);
    }
  };

  const updateQuantity = (menuItemId: bigint, delta: number) => {
    setCart(
      cart
        .map((item) => {
          if (item.menuItemId === menuItemId) {
            const newQty = item.quantity + BigInt(delta);
            if (newQty <= BigInt(0)) return null;
            return {
              ...item,
              quantity: newQty,
              total: newQty * item.price,
            };
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const removeFromCart = (menuItemId: bigint) => {
    setCart(cart.filter((item) => item.menuItemId !== menuItemId));
  };

  const subtotal = cart.reduce((sum, item) => sum + Number(item.total), 0);
  const taxRate = 0.05;
  const taxAmount = Math.round(subtotal * taxRate);
  const netTotal = subtotal + taxAmount;

  const handlePayment = async (mode: PaymentMode) => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    if (mode === PaymentMode.credit) {
      setShowCreditModal(true);
      return;
    }

    try {
      const lineItems: LineItem[] = cart.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.total,
      }));

      const order = await createOrder.mutateAsync({
        orderType,
        lineItems,
        paymentMode: mode,
      });

      toast.success(`Order #${order.orderId} completed`);
      setCart([]);
    } catch (error) {
      toast.error('Failed to create order');
      console.error(error);
    }
  };

  const handleCreditConfirm = async (customerName: string, phone: string) => {
    try {
      const lineItems: LineItem[] = cart.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.total,
      }));

      const order = await createOrder.mutateAsync({
        orderType,
        lineItems,
        paymentMode: PaymentMode.credit,
      });

      await addCredit.mutateAsync({
        customerName,
        phone,
        outstanding: BigInt(netTotal),
      });

      toast.success(`Credit order #${order.orderId} created for ${customerName}`);
      setCart([]);
      setShowCreditModal(false);
    } catch (error) {
      toast.error('Failed to create credit order');
      console.error(error);
    }
  };

  const handleHold = () => {
    toast.info('Hold feature coming soon');
  };

  const handleCancel = () => {
    if (cart.length > 0 && confirm('Clear current order?')) {
      setCart([]);
      toast.success('Order cleared');
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] gap-4 p-4">
      {/* Left Panel - Menu */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12 text-lg"
          />
        </div>

        <Tabs value={activeCategory} onValueChange={setActiveCategory}>
          <TabsList className="w-full h-12">
            {categories.map((cat) => (
              <TabsTrigger key={cat} value={cat} className="flex-1 text-base">
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {subcategories.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={activeSubcategory === '' ? 'default' : 'outline'}
              onClick={() => setActiveSubcategory('')}
              size="sm"
            >
              All
            </Button>
            {subcategories.map((sub) => (
              <Button
                key={sub}
                variant={activeSubcategory === sub ? 'default' : 'outline'}
                onClick={() => setActiveSubcategory(sub)}
                size="sm"
              >
                {sub}
              </Button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filteredItems.map((item) => (
              <Card
                key={Number(item.id)}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => addToCart(item)}
              >
                <CardContent className="p-4">
                  <div className="font-semibold text-base mb-2">{item.name}</div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold">₹{Number(item.price)}</span>
                    <Badge variant={item.category === 'FOOD' ? 'default' : 'secondary'}>
                      {item.subcategory}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Bill Summary */}
      <Card className="w-96 flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Bill Summary</span>
            <Badge variant="outline">#{Math.floor(Math.random() * 1000)}</Badge>
          </CardTitle>
          <div className="flex gap-2 mt-2">
            <Button
              variant={orderType === OrderType.dineIn ? 'default' : 'outline'}
              onClick={() => setOrderType(OrderType.dineIn)}
              size="sm"
              className="flex-1"
            >
              Dine-in
            </Button>
            <Button
              variant={orderType === OrderType.takeAway ? 'default' : 'outline'}
              onClick={() => setOrderType(OrderType.takeAway)}
              size="sm"
              className="flex-1"
            >
              Takeaway
            </Button>
            <Button
              variant={orderType === OrderType.delivery ? 'default' : 'outline'}
              onClick={() => setOrderType(OrderType.delivery)}
              size="sm"
              className="flex-1"
            >
              Delivery
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col">
          <div className="flex-1 overflow-auto space-y-2 mb-4">
            {cart.map((item) => (
              <div key={Number(item.menuItemId)} className="flex items-center gap-2 p-2 bg-muted rounded">
                <div className="flex-1">
                  <div className="font-medium">{item.name}</div>
                  <div className="text-sm text-muted-foreground">₹{Number(item.price)} each</div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8"
                    onClick={() => updateQuantity(item.menuItemId, -1)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center font-semibold">{Number(item.quantity)}</span>
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8"
                    onClick={() => updateQuantity(item.menuItemId, 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={() => removeFromCart(item.menuItemId)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="font-semibold w-20 text-right">₹{Number(item.total)}</div>
              </div>
            ))}
          </div>

          <Separator className="my-4" />

          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-base">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-base">
              <span>Tax (5%)</span>
              <span>₹{taxAmount}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-xl font-bold">
              <span>Net Total</span>
              <span>₹{netTotal}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-2">
            <Button onClick={() => handlePayment(PaymentMode.cash)} className="h-12 bg-green-600 hover:bg-green-700">
              CASH
            </Button>
            <Button onClick={() => handlePayment(PaymentMode.upi)} className="h-12">
              UPI
            </Button>
            <Button onClick={() => handlePayment(PaymentMode.card)} className="h-12">
              CARD
            </Button>
            <Button onClick={() => handlePayment(PaymentMode.credit)} className="h-12 bg-red-600 hover:bg-red-700">
              CREDIT
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" onClick={handleHold} className="h-10">
              <Save className="h-4 w-4 mr-1" />
              Hold
            </Button>
            <Button variant="outline" onClick={handleCancel} className="h-10">
              <X className="h-4 w-4 mr-1" />
              Cancel
            </Button>
            <Button variant="outline" className="h-10" disabled>
              <Printer className="h-4 w-4 mr-1" />
              Print
            </Button>
          </div>
        </CardContent>
      </Card>

      <CreditCustomerModal
        open={showCreditModal}
        onClose={() => setShowCreditModal(false)}
        onConfirm={handleCreditConfirm}
        amount={netTotal}
      />
    </div>
  );
}
