import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useCashEntries, useAddCashEntry, useCloseCash } from '../hooks/useQueries';
import { CashEntryType } from '../backend';
import { toast } from 'sonner';
import { useMemo } from 'react';

export default function PettyCashScreen() {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [entryType, setEntryType] = useState<CashEntryType>(CashEntryType.inflow);
  const { data: cashEntries = [] } = useCashEntries();
  const addCashEntry = useAddCashEntry();
  const closeCash = useCloseCash();

  const today = new Date().setHours(0, 0, 0, 0);

  const todayEntries = useMemo(() => {
    return cashEntries.filter((entry) => {
      const entryDate = new Date(Number(entry.timestamp) / 1_000_000).setHours(0, 0, 0, 0);
      return entryDate === today;
    });
  }, [cashEntries, today]);

  const runningBalance = useMemo(() => {
    return todayEntries.reduce((sum, entry) => {
      if (entry.entryType === CashEntryType.inflow || entry.entryType === CashEntryType.opening) {
        return sum + Number(entry.amount);
      } else if (entry.entryType === CashEntryType.outflow) {
        return sum - Number(entry.amount);
      }
      return sum;
    }, 0);
  }, [todayEntries]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      await addCashEntry.mutateAsync({
        entryType,
        amount: BigInt(Math.round(amountNum)),
        description,
      });

      toast.success('Cash entry recorded');
      setAmount('');
      setDescription('');
    } catch (error) {
      toast.error('Failed to record cash entry');
      console.error(error);
    }
  };

  const handleDailyClose = async () => {
    if (!confirm('Close cash for today?')) return;

    try {
      await closeCash.mutateAsync();
      toast.success('Cash closed successfully');
    } catch (error) {
      toast.error('Failed to close cash');
      console.error(error);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Petty Cash</h1>
        <p className="text-muted-foreground">Manage daily cash flow</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Running Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{runningBalance.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Today's Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayEntries.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={handleDailyClose} className="w-full" disabled={closeCash.isPending}>
              Daily Close
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Add Cash Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Entry Type</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={entryType === CashEntryType.opening ? 'default' : 'outline'}
                    onClick={() => setEntryType(CashEntryType.opening)}
                    className="flex-1"
                  >
                    Opening
                  </Button>
                  <Button
                    type="button"
                    variant={entryType === CashEntryType.inflow ? 'default' : 'outline'}
                    onClick={() => setEntryType(CashEntryType.inflow)}
                    className="flex-1"
                  >
                    In
                  </Button>
                  <Button
                    type="button"
                    variant={entryType === CashEntryType.outflow ? 'default' : 'outline'}
                    onClick={() => setEntryType(CashEntryType.outflow)}
                    className="flex-1"
                  >
                    Out
                  </Button>
                </div>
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

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter description"
                  rows={3}
                />
              </div>

              <Button type="submit" className="w-full h-12" disabled={addCashEntry.isPending}>
                {addCashEntry.isPending ? 'Recording...' : 'Add Entry'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today's Entries</CardTitle>
          </CardHeader>
          <CardContent>
            {todayEntries.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No entries today</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {todayEntries.map((entry) => (
                    <TableRow key={Number(entry.entryId)}>
                      <TableCell>
                        <Badge
                          variant={
                            entry.entryType === CashEntryType.inflow || entry.entryType === CashEntryType.opening
                              ? 'default'
                              : 'destructive'
                          }
                        >
                          {entry.entryType}
                        </Badge>
                      </TableCell>
                      <TableCell>{entry.description}</TableCell>
                      <TableCell className="text-right">₹{Number(entry.amount).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
