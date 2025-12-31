import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { DollarSign, Plus, Receipt } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useCompanySession } from "@/hooks/useCompanySession";
import { useLocation } from "wouter";

export default function Payments() {
  const [, setLocation] = useLocation();
  const { session, loading: sessionLoading } = useCompanySession();
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!sessionLoading && !session) {
      setLocation('/company-login');
    }
  }, [session, sessionLoading, setLocation]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    purchaseOrderId: "",
    amount: "",
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: "",
    referenceNumber: "",
    notes: "",
  });

  const utils = trpc.useUtils();
  const { data: orders } = trpc.purchaseOrders.list.useQuery(undefined, {
    enabled: !!session, // Only run query when authenticated
  });
  const { data: companies } = trpc.companies.list.useQuery(undefined, {
    enabled: !!session, // Only run query when authenticated
  });
  
  const createMutation = trpc.payments.create.useMutation({
    onSuccess: () => {
      utils.purchaseOrders.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Payment recorded successfully");
      setIsCreateOpen(false);
      setSelectedOrderId(null);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      purchaseOrderId: "",
      amount: "",
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: "",
      referenceNumber: "",
      notes: "",
    });
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountInCents = Math.round(parseFloat(formData.amount) * 100);
    
    createMutation.mutate({
      ...formData,
      purchaseOrderId: parseInt(formData.purchaseOrderId),
      amount: amountInCents,
      paymentDate: new Date(formData.paymentDate),
    });
  };

  const getCompanyName = (companyId: number) => {
    return companies?.find(c => c.id === companyId)?.name || "Unknown";
  };

  const getCompanyCode = (companyId: number) => {
    return companies?.find(c => c.id === companyId)?.code || "N/A";
  };

  const unpaidOrders = orders?.filter(o => o.paymentStatus !== "paid") || [];
  const paidOrders = orders?.filter(o => o.paymentStatus === "paid") || [];

  const selectedOrder = orders?.find(o => o.id === parseInt(formData.purchaseOrderId));

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-yellow-100 p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Fee Payments</h1>
            <p className="text-muted-foreground mt-2">
              Track and record ARSP fee payments from mining companies
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={(open) => {
            if (!open) {
              setIsCreateOpen(false);
              setSelectedOrderId(null);
              resetForm();
            } else {
              setIsCreateOpen(true);
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Record Payment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>Record Payment</DialogTitle>
                  <DialogDescription>
                    Register a payment received for ARSP fees
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="purchaseOrderId">Purchase Order *</Label>
                    <Select 
                      value={formData.purchaseOrderId} 
                      onValueChange={(value) => setFormData({ ...formData, purchaseOrderId: value })} 
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select purchase order" />
                      </SelectTrigger>
                      <SelectContent>
                        {unpaidOrders.map((order) => (
                          <SelectItem key={order.id} value={order.id.toString()}>
                            {order.orderNumber} - {getCompanyCode(order.companyId)} - {formatCurrency(order.arspFee)} due
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedOrder && (
                    <div className="p-3 bg-muted rounded-md space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Company:</span>
                        <span className="font-medium">{getCompanyName(selectedOrder.companyId)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Amount:</span>
                        <span className="font-medium">{formatCurrency(selectedOrder.totalAmount)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">ARSP Fee (15%):</span>
                        <span className="font-semibold text-accent">{formatCurrency(selectedOrder.arspFee)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Payment Status:</span>
                        <span className="font-medium capitalize">{selectedOrder.paymentStatus}</span>
                      </div>
                    </div>
                  )}

                  <div className="grid gap-2">
                    <Label htmlFor="amount">Payment Amount (USD) *</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                    {selectedOrder && formData.amount && (
                      <p className="text-xs text-muted-foreground">
                        {parseFloat(formData.amount) * 100 >= selectedOrder.arspFee 
                          ? "✓ Full payment" 
                          : "⚠ Partial payment"}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="paymentDate">Payment Date *</Label>
                    <Input
                      id="paymentDate"
                      type="date"
                      value={formData.paymentDate}
                      onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="paymentMethod">Payment Method</Label>
                    <Input
                      id="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                      placeholder="e.g., Bank Transfer, Cash, Check"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="referenceNumber">Reference Number</Label>
                    <Input
                      id="referenceNumber"
                      value={formData.referenceNumber}
                      onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                      placeholder="Transaction reference or receipt number"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Additional notes (optional)"
                      rows={2}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createMutation.isPending}>
                    Record Payment
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="bg-white/80 backdrop-blur shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-600" />
                Pending Payments
              </CardTitle>
              <CardDescription>
                {unpaidOrders.length} orders awaiting payment
              </CardDescription>
            </CardHeader>
            <CardContent>
              {unpaidOrders.length > 0 ? (
                <div className="space-y-3">
                  {unpaidOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="space-y-1">
                        <p className="font-mono font-semibold text-sm">{order.orderNumber}</p>
                        <p className="text-xs text-muted-foreground">{getCompanyName(order.companyId)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-accent">{formatCurrency(order.arspFee)}</p>
                        <p className="text-xs text-muted-foreground capitalize">{order.paymentStatus}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <DollarSign className="mx-auto h-10 w-10 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mt-2">All fees collected!</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-green-600" />
                Paid Orders
              </CardTitle>
              <CardDescription>
                {paidOrders.length} orders fully paid
              </CardDescription>
            </CardHeader>
            <CardContent>
              {paidOrders.length > 0 ? (
                <div className="space-y-3">
                  {paidOrders.slice(0, 5).map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg bg-green-50">
                      <div className="space-y-1">
                        <p className="font-mono font-semibold text-sm">{order.orderNumber}</p>
                        <p className="text-xs text-muted-foreground">{getCompanyName(order.companyId)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-700">{formatCurrency(order.arspFee)}</p>
                        <p className="text-xs text-green-600">✓ Paid</p>
                      </div>
                    </div>
                  ))}
                  {paidOrders.length > 5 && (
                    <p className="text-xs text-center text-muted-foreground">
                      +{paidOrders.length - 5} more paid orders
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Receipt className="mx-auto h-10 w-10 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mt-2">No paid orders yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white/80 backdrop-blur shadow-lg">
          <CardHeader>
            <CardTitle>All Purchase Orders - Payment Status</CardTitle>
            <CardDescription>
              Overview of all orders and their payment status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {orders && orders.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">ARSP Fee</TableHead>
                    <TableHead>Payment Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono font-semibold">{order.orderNumber}</TableCell>
                      <TableCell>
                        <div className="font-medium">{getCompanyCode(order.companyId)}</div>
                        <div className="text-xs text-muted-foreground">{getCompanyName(order.companyId)}</div>
                      </TableCell>
                      <TableCell className="text-sm">{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right font-semibold text-accent">{formatCurrency(order.arspFee)}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          order.paymentStatus === "paid" ? "bg-green-100 text-green-800" :
                          order.paymentStatus === "partial" ? "bg-orange-100 text-orange-800" :
                          "bg-gray-100 text-gray-800"
                        }`}>
                          {order.paymentStatus}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No orders found</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Create purchase orders to track payments
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

// Missing imports
import { AlertCircle, FileText } from "lucide-react";
