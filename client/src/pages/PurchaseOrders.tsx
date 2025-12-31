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
import { FileText, Plus, Eye, Pencil, Trash2, DollarSign } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useCompanySession } from "@/hooks/useCompanySession";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function PurchaseOrders() {
  const [, setLocation] = useLocation();
  const { session, isCompanyUser, isArspAdmin, companyId, loading: sessionLoading } = useCompanySession();
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!sessionLoading && !session) {
      setLocation('/company-login');
    }
  }, [session, sessionLoading, setLocation]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [viewingOrder, setViewingOrder] = useState<any>(null);
  const [formData, setFormData] = useState({
    orderNumber: "",
    companyId: "",
    description: "",
    totalAmount: "",
    currency: "USD",
    orderDate: new Date().toISOString().split('T')[0],
    status: "pending" as "pending" | "approved" | "paid" | "cancelled",
    notes: "",
  });

  const utils = trpc.useUtils();
  const { data: allOrders, isLoading } = trpc.purchaseOrders.list.useQuery(undefined, {
    refetchInterval: 5000, // Auto-refresh every 5 seconds for real-time monitoring
    enabled: !!session, // Only run query when authenticated
  });
  const { data: companies } = trpc.companies.list.useQuery(undefined, {
    enabled: !!session, // Only run query when authenticated
  });
  
  // Filter orders by company if logged in as company user
  // ARSP admin sees all orders from all companies
  const orders = useMemo(() => {
    if (isArspAdmin) {
      // ARSP admin sees everything
      return allOrders;
    }
    if (isCompanyUser && companyId && allOrders) {
      // Company users see only their orders
      return allOrders.filter(order => order.companyId === companyId);
    }
    return allOrders;
  }, [allOrders, isCompanyUser, isArspAdmin, companyId]);
  
  const createMutation = trpc.purchaseOrders.create.useMutation({
    onSuccess: () => {
      utils.purchaseOrders.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Purchase order created successfully");
      setIsCreateOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.purchaseOrders.update.useMutation({
    onSuccess: () => {
      utils.purchaseOrders.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Purchase order updated successfully");
      setEditingOrder(null);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.purchaseOrders.delete.useMutation({
    onSuccess: () => {
      utils.purchaseOrders.list.invalidate();
      utils.dashboard.stats.invalidate();
      toast.success("Purchase order deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      orderNumber: "",
      companyId: "",
      description: "",
      totalAmount: "",
      currency: "USD",
      orderDate: new Date().toISOString().split('T')[0],
      status: "pending",
      notes: "",
    });
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const calculateFee = (amount: string) => {
    const amountInCents = Math.round(parseFloat(amount || "0") * 100);
    return Math.round(amountInCents * 0.15);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const totalAmountInCents = Math.round(parseFloat(formData.totalAmount) * 100);
    
    if (editingOrder) {
      updateMutation.mutate({
        id: editingOrder.id,
        ...formData,
        companyId: parseInt(formData.companyId),
        totalAmount: totalAmountInCents,
        orderDate: new Date(formData.orderDate),
      });
    } else {
      createMutation.mutate({
        ...formData,
        companyId: parseInt(formData.companyId),
        totalAmount: totalAmountInCents,
        orderDate: new Date(formData.orderDate),
      });
    }
  };

  const handleEdit = (order: any) => {
    setEditingOrder(order);
    setFormData({
      orderNumber: order.orderNumber,
      companyId: order.companyId.toString(),
      description: order.description,
      totalAmount: (order.totalAmount / 100).toString(),
      currency: order.currency,
      orderDate: new Date(order.orderDate).toISOString().split('T')[0],
      status: order.status,
      notes: order.notes || "",
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this purchase order?")) {
      deleteMutation.mutate({ id });
    }
  };

  const getCompanyName = (companyId: number) => {
    return companies?.find(c => c.id === companyId)?.name || "Unknown";
  };

  const getCompanyCode = (companyId: number) => {
    return companies?.find(c => c.id === companyId)?.code || "N/A";
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-yellow-100 p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Purchase Orders</h1>
            <p className="text-muted-foreground mt-2">
              Monitor all Bon de Commande and track 15% ARSP fees
            </p>
          </div>
          <Dialog open={isCreateOpen || !!editingOrder} onOpenChange={(open) => {
            if (!open) {
              setIsCreateOpen(false);
              setEditingOrder(null);
              resetForm();
            } else {
              setIsCreateOpen(true);
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Purchase Order
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>{editingOrder ? "Edit Purchase Order" : "Create Purchase Order"}</DialogTitle>
                  <DialogDescription>
                    {editingOrder ? "Update purchase order details" : "Register a new Bon de Commande"}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="orderNumber">Order Number *</Label>
                    <Input
                      id="orderNumber"
                      value={formData.orderNumber}
                      onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                      placeholder="e.g., BC-2025-001"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="companyId">Company *</Label>
                    <Select value={formData.companyId} onValueChange={(value) => setFormData({ ...formData, companyId: value })} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select company" />
                      </SelectTrigger>
                      <SelectContent>
                        {companies?.filter(c => c.status === "active").map((company) => (
                          <SelectItem key={company.id} value={company.id.toString()}>
                            {company.code} - {company.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Description of parts/items purchased"
                      required
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="totalAmount">Total Amount (USD) *</Label>
                      <Input
                        id="totalAmount"
                        type="number"
                        step="0.01"
                        value={formData.totalAmount}
                        onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                        placeholder="0.00"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>ARSP Fee (15%)</Label>
                      <div className="flex items-center h-10 px-3 rounded-md border bg-muted text-sm font-semibold text-accent">
                        {formatCurrency(calculateFee(formData.totalAmount))}
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="orderDate">Order Date *</Label>
                    <Input
                      id="orderDate"
                      type="date"
                      value={formData.orderDate}
                      onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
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
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                    {editingOrder ? "Update" : "Create"} Order
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="bg-white/80 backdrop-blur shadow-lg">
          <CardHeader>
            <CardTitle>All Purchase Orders</CardTitle>
            <CardDescription>
              {orders?.length || 0} Bon de Commande registered
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded"></div>
                ))}
              </div>
            ) : orders && orders.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Total Amount</TableHead>
                      <TableHead className="text-right">ARSP Fee (15%)</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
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
                        <TableCell className="text-right font-medium">{formatCurrency(order.totalAmount)}</TableCell>
                        <TableCell className="text-right font-semibold text-accent">{formatCurrency(order.arspFee)}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            order.status === "approved" ? "bg-blue-100 text-blue-800" :
                            order.status === "paid" ? "bg-green-100 text-green-800" :
                            order.status === "cancelled" ? "bg-red-100 text-red-800" :
                            "bg-yellow-100 text-yellow-800"
                          }`}>
                            {order.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            order.paymentStatus === "paid" ? "bg-green-100 text-green-800" :
                            order.paymentStatus === "partial" ? "bg-orange-100 text-orange-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {order.paymentStatus}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setViewingOrder(order)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(order)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(order.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No purchase orders</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Start by creating your first Bon de Commande
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* View Order Dialog */}
        <Dialog open={!!viewingOrder} onOpenChange={() => setViewingOrder(null)}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Purchase Order Details</DialogTitle>
              <DialogDescription>
                Order #{viewingOrder?.orderNumber}
              </DialogDescription>
            </DialogHeader>
            {viewingOrder && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Company</Label>
                    <p className="font-medium">{getCompanyName(viewingOrder.companyId)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Order Date</Label>
                    <p className="font-medium">{new Date(viewingOrder.orderDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Description</Label>
                  <p className="mt-1">{viewingOrder.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Total Amount</Label>
                    <p className="text-lg font-semibold">{formatCurrency(viewingOrder.totalAmount)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">ARSP Fee (15%)</Label>
                    <p className="text-lg font-semibold text-accent">{formatCurrency(viewingOrder.arspFee)}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Status</Label>
                    <p className="font-medium capitalize">{viewingOrder.status}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Payment Status</Label>
                    <p className="font-medium capitalize">{viewingOrder.paymentStatus}</p>
                  </div>
                </div>
                {viewingOrder.notes && (
                  <div>
                    <Label className="text-muted-foreground">Notes</Label>
                    <p className="mt-1">{viewingOrder.notes}</p>
                  </div>
                )}
                {viewingOrder.qrCode && (
                  <div className="border-t pt-4">
                    <Label className="text-muted-foreground">QR Code for Verification</Label>
                    <div className="mt-2 flex justify-center">
                      <img src={viewingOrder.qrCode} alt="Order QR Code" className="w-48 h-48 border rounded-lg" />
                    </div>
                    <p className="text-xs text-center text-muted-foreground mt-2">
                      Scan this QR code to verify purchase order authenticity
                    </p>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
