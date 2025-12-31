import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { FileDown, FileText, Calendar } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCompanySession } from "@/hooks/useCompanySession";
import { useLocation } from "wouter";

export default function Reports() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const { session, loading: sessionLoading } = useCompanySession();
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!sessionLoading && !session) {
      setLocation('/company-login');
    }
  }, [session, sessionLoading, setLocation]);
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);

  const { data: reportData, isLoading, refetch } = trpc.reports.generateMonthly.useQuery(
    { year: selectedYear, month: selectedMonth },
    { enabled: false }
  );

  const exportHTMLMutation = trpc.reports.exportMonthlyHTML.useMutation({
    onSuccess: (data) => {
      if (data?.html) {
        // Create a blob and download
        const blob = new Blob([data.html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ARSP_Report_${selectedYear}_${selectedMonth.toString().padStart(2, '0')}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("Report exported successfully");
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleGenerateReport = () => {
    refetch();
  };

  const handleExportHTML = () => {
    exportHTMLMutation.mutate({ year: selectedYear, month: selectedMonth });
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from({ length: 10 }, (_, i) => currentDate.getFullYear() - i);

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-yellow-100 p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Monthly Reports</h1>
          <p className="text-muted-foreground mt-2">
            Generate and export comprehensive monthly reports for ARSP fee collection
          </p>
        </div>

        <Card className="bg-white/80 backdrop-blur shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Select Report Period
            </CardTitle>
            <CardDescription>
              Choose the month and year for the report you want to generate
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Month</label>
                <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((month, index) => (
                      <SelectItem key={index} value={(index + 1).toString()}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Year</label>
                <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={handleGenerateReport} disabled={isLoading}>
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
              <Button 
                onClick={handleExportHTML} 
                variant="outline"
                disabled={exportHTMLMutation.isPending || !reportData}
              >
                <FileDown className="h-4 w-4 mr-2" />
                Export HTML
              </Button>
            </div>
          </CardContent>
        </Card>

        {reportData && (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="bg-white/80 backdrop-blur shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Purchase Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{reportData.totalOrders}</div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Order Amount
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(reportData.totalAmount)}</div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total ARSP Fees (15%)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{formatCurrency(reportData.totalFees)}</div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Fees Collected
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(reportData.totalPaid)}</div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Pending Fees
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{formatCurrency(reportData.pendingFees)}</div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Payment Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm space-y-1">
                    <div>Paid: <strong>{reportData.paidOrdersCount}</strong></div>
                    <div>Partial: <strong>{reportData.partialOrdersCount}</strong></div>
                    <div>Unpaid: <strong>{reportData.unpaidOrdersCount}</strong></div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-white/80 backdrop-blur shadow-lg">
              <CardHeader>
                <CardTitle>Report Summary</CardTitle>
                <CardDescription>
                  {months[selectedMonth - 1]} {selectedYear} - {reportData.totalOrders} purchase orders processed
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p>
                    During this period, ARSP processed <strong>{reportData.totalOrders}</strong> purchase orders 
                    with a combined value of <strong>{formatCurrency(reportData.totalAmount)}</strong>.
                  </p>
                  <p>
                    The total regulatory fees (15%) amount to <strong>{formatCurrency(reportData.totalFees)}</strong>, 
                    of which <strong>{formatCurrency(reportData.totalPaid)}</strong> has been collected.
                  </p>
                  <p>
                    Outstanding fees: <strong className="text-orange-600">{formatCurrency(reportData.pendingFees)}</strong>
                  </p>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* DIVALASER Footer */}
        <div className="mt-8 pt-6 border-t text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <img src="/divalaser-logo.png" alt="DIVALASER" className="h-6" />
            <span>Powered by <strong>DIVALASER SOFTWARE SOLUTION</strong> | Developed by <strong>Bertin Tshisuaka</strong></span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
