import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useCreditLedgers } from '../hooks/useQueries';
import { Eye } from 'lucide-react';

export default function CreditLedgerScreen() {
  const { data: creditLedgers = [], isLoading } = useCreditLedgers();
  const navigate = useNavigate();

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Credit Ledger</h1>
        <p className="text-muted-foreground">Manage customer credit accounts</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Customer Credits</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading...</div>
          ) : creditLedgers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No credit accounts found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead className="text-right">Total Credit</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {creditLedgers.map(([id, ledger]) => (
                  <TableRow key={Number(id)}>
                    <TableCell className="font-medium">{ledger.customerName}</TableCell>
                    <TableCell>{ledger.phone}</TableCell>
                    <TableCell className="text-right">₹{Number(ledger.totalCredit).toLocaleString()}</TableCell>
                    <TableCell className="text-right text-green-600">
                      ₹{Number(ledger.totalPaid).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="destructive">₹{Number(ledger.outstanding).toLocaleString()}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate({ to: `/credit-ledger/${id}` })}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
