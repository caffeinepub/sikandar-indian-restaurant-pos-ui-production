import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useInventory, useUpdateStock } from '../hooks/useQueries';
import { AlertTriangle, Edit } from 'lucide-react';
import { toast } from 'sonner';

export default function InventoryScreen() {
  const { data: inventory = [], isLoading } = useInventory();
  const updateStock = useUpdateStock();
  const [selectedItem, setSelectedItem] = useState<bigint | null>(null);
  const [newStock, setNewStock] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleUpdateStock = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedItem) return;

    const stockNum = parseInt(newStock);
    if (isNaN(stockNum) || stockNum < 0) {
      toast.error('Please enter a valid stock quantity');
      return;
    }

    try {
      await updateStock.mutateAsync({
        inventoryId: selectedItem,
        quantity: BigInt(stockNum),
      });

      toast.success('Stock updated successfully');
      setDialogOpen(false);
      setNewStock('');
      setSelectedItem(null);
    } catch (error) {
      toast.error('Failed to update stock');
      console.error(error);
    }
  };

  const openUpdateDialog = (item: any) => {
    setSelectedItem(item.inventoryId);
    setNewStock(Number(item.currentStock).toString());
    setDialogOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Inventory</h1>
        <p className="text-muted-foreground">Manage stock levels</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading...</div>
          ) : inventory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No inventory items found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item Name</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead className="text-right">Current Stock</TableHead>
                  <TableHead className="text-right">Reorder Level</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventory.map((item) => {
                  const isLowStock = item.currentStock <= item.reorderLevel;
                  return (
                    <TableRow key={Number(item.inventoryId)}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell className="text-right">{Number(item.currentStock)}</TableCell>
                      <TableCell className="text-right">{Number(item.reorderLevel)}</TableCell>
                      <TableCell className="text-center">
                        {isLowStock ? (
                          <Badge variant="destructive" className="gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Low Stock
                          </Badge>
                        ) : (
                          <Badge variant="default">OK</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={() => openUpdateDialog(item)}>
                          <Edit className="h-4 w-4 mr-1" />
                          Update
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Stock</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateStock} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newStock">New Stock Quantity</Label>
              <Input
                id="newStock"
                type="number"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                placeholder="Enter new stock quantity"
                required
                className="h-12 text-lg"
              />
            </div>
            <Button type="submit" className="w-full h-12" disabled={updateStock.isPending}>
              {updateStock.isPending ? 'Updating...' : 'Update Stock'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
