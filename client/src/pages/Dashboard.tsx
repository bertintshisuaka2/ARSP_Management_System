import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { Building2, FileText, DollarSign, AlertCircle, TrendingUp } from "lucide-react";
import { useCompanySession } from "@/hooks/useCompanySession";
import { useLocation } from "wouter";
import { useEffect } from "react";

// Company-specific mining images mapping
const companyImages: Record<string, string> = {
  'TFM': '/mining-copper-1.jpg',
  'KCC': '/mining-copper-2.jpg',
  'KAMOA': '/mining-copper-3.jpg',
  'MMG': '/mining-cobalt-1.jpg',
  'MMI': '/mining-general-1.jpg',
  'METACOL': '/mining-copper-1.jpg',
  'SICOMINES': '/mining-copper-2.jpg',
  'BOSS': '/mining-copper-3.jpg',
  'RUASHI': '/mining-cobalt-1.jpg',
};

export default function Dashboard() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const { session, isCompanyUser, isArspAdmin, companyName, loading: sessionLoading } = useCompanySession();
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!sessionLoading && !session) {
      setLocation('/company-login');
    }
  }, [session, sessionLoading, setLocation]);
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery(undefined, {
    refetchInterval: 5000, // Auto-refresh every 5 seconds for real-time monitoring
    enabled: !!session, // Only run query when authenticated
  });

  // Get company-specific hero image
  const heroImage = companyName && companyImages[companyName] ? companyImages[companyName] : '/mining-general-1.jpg';

  // Show loading while session is being loaded
  if (sessionLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const statCards = [
    {
      title: "Active Companies",
      value: stats?.activeCompanies || 0,
      icon: Building2,
      description: "Mining companies registered",
      color: "text-blue-600",
    },
    {
      title: "Total Purchase Orders",
      value: stats?.totalOrders || 0,
      icon: FileText,
      description: "All Bon de Commande",
      color: "text-green-600",
    },
    {
      title: "Total ARSP Fees",
      value: formatCurrency(stats?.totalFees || 0),
      icon: DollarSign,
      description: "15% regulatory fees",
      color: "text-purple-600",
    },
    {
      title: "Fees Collected",
      value: formatCurrency(stats?.feesCollected || 0),
      icon: TrendingUp,
      description: "Payments received",
      color: "text-emerald-600",
    },
    {
      title: "Pending Fees",
      value: formatCurrency(stats?.pendingFees || 0),
      icon: AlertCircle,
      description: `${stats?.pendingOrders || 0} unpaid orders`,
      color: "text-orange-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-yellow-100">
        {/* Hero Section with Company-Specific Mining Image */}
        <div className="relative h-64 rounded-lg overflow-hidden mb-8 shadow-xl">
          <img 
            src={heroImage} 
            alt={`${companyName || 'Mining'} Operations`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent flex items-center">
            <div className="px-8">
              {isArspAdmin ? (
                <>
                  <h1 className="text-4xl font-bold text-white drop-shadow-lg">ARSP Administrator Dashboard</h1>
                  <p className="text-white/90 mt-2 text-lg drop-shadow">
                    {t.nav.dashboard.includes('Dashboard') 
                      ? 'Real-time monitoring of all companies, purchase orders, and 15% fee collections' 
                      : 'Surveillance en temps réel de toutes les sociétés, bons de commande et collecte des frais de 15%'}
                  </p>
                </>
              ) : isCompanyUser && companyName ? (
                <>
                  <h1 className="text-4xl font-bold text-white drop-shadow-lg">Welcome, {companyName}!</h1>
                  <p className="text-white/90 mt-2 text-lg drop-shadow">
                    {t.nav.dashboard.includes('Dashboard') 
                      ? 'Manage your purchase orders and track ARSP fee payments' 
                      : 'Gérez vos bons de commande et suivez les paiements des frais ARSP'}
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-4xl font-bold text-white drop-shadow-lg">Dashboard Overview</h1>
                  <p className="text-white/90 mt-2 text-lg drop-shadow">
                    Real-time monitoring of purchase orders and ARSP fee collections in Lualaba, DRC
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6 px-2">
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Card key={i} className="bg-white/80 backdrop-blur">
                  <CardHeader className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                    <div className="h-8 bg-muted rounded w-3/4 mt-2"></div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {statCards.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.title} className="bg-white/80 backdrop-blur hover:bg-white/90 transition-all shadow-lg hover:shadow-xl">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                      <Icon className={`h-5 w-5 ${stat.color}`} />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          <Card className="bg-white/80 backdrop-blur shadow-lg">
            <CardHeader>
              <CardTitle>About ARSP Monitoring System</CardTitle>
              <CardDescription>
                Centralized system for monitoring and collecting regulatory fees
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-foreground">
                The <strong>Agence de Régulation du Secteur Privé (ARSP)</strong> is the legal agency responsible for collecting 
                15% regulatory fees from every purchase order (Bon de Commande) issued by mining companies operating in 
                Lualaba province, Democratic Republic of Congo.
              </p>
              <p className="text-sm text-foreground">
                This system provides real-time monitoring of all purchase orders from major mining companies including 
                TFM, KCC, KAMOA, MMG, MMI, METACOL, and others, ensuring transparent and efficient fee collection.
              </p>
            </CardContent>
          </Card>

          {/* DIVALASER Footer */}
          <div className="mt-8 pt-6 border-t border-amber-200 text-center pb-6">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <img src="/divalaser-logo.png" alt="DIVALASER" className="h-6" />
              <span>Powered by <strong>DIVALASER SOFTWARE SOLUTION</strong> | Developed by <strong>Bertin Tshisuaka</strong></span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
