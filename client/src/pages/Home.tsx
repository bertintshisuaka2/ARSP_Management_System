import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Building2, FileText, DollarSign, BarChart3, Shield, Clock, Code } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { t } = useLanguage();

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate("/dashboard");
    }
  }, [loading, isAuthenticated, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  const features = [
    {
      icon: Building2,
      title: t.features.companyManagement,
      description: t.features.companyManagementDesc,
    },
    {
      icon: FileText,
      title: t.features.purchaseOrderMonitoring,
      description: t.features.purchaseOrderMonitoringDesc,
    },
    {
      icon: DollarSign,
      title: t.features.automaticFeeCalculation,
      description: t.features.automaticFeeCalculationDesc,
    },
    {
      icon: BarChart3,
      title: t.features.analyticsReports,
      description: t.features.analyticsReportsDesc,
    },
    {
      icon: Clock,
      title: t.features.realTimeUpdates,
      description: t.features.realTimeUpdatesDesc,
    },
    {
      icon: Shield,
      title: t.features.secureCompliant,
      description: t.features.secureCompliantDesc,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-amber-50">
      {/* DIVALASER Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white py-4 border-b-4 border-blue-400">
        <div className="container">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <img src="/divalaser-logo.png" alt="DIVALASER" className="h-12 md:h-16 drop-shadow-lg" />
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">DIVALASER SOFTWARE SOLUTION</h1>
                <p className="text-sm md:text-base text-blue-100 mt-1">Professional Software Development & Solutions</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur px-4 py-2 rounded-lg border border-white/20">
              <img 
                src="/bertin-tshisuaka.jpg" 
                alt="Bertin Tshisuaka" 
                className="h-12 w-12 rounded-full object-cover border-2 border-white shadow-lg"
              />
              <div>
                <p className="text-sm font-semibold flex items-center gap-1">
                  <Code className="h-3 w-3" />
                  Developed by
                </p>
                <p className="text-base font-bold">Bertin Tshisuaka</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            {APP_LOGO && <img src={APP_LOGO} alt="ARSP Logo" className="h-10 w-10" />}
            <div>
              <h1 className="text-xl font-bold text-foreground">{APP_TITLE}</h1>
              <p className="text-xs text-muted-foreground">{t.home.footer}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Button asChild>
              <a href={getLoginUrl()}>{t.nav.signIn}</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section with Background Image */}
      <section className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/hero-mining-lualaba.jpg)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40"></div>
        </div>
        <div className="relative container py-32 md:py-40">
          <div className="max-w-3xl space-y-6 text-white">
            <h2 className="text-4xl md:text-5xl font-bold drop-shadow-lg">
              {t.home.title}
            </h2>
            <p className="text-xl drop-shadow-md text-gray-100">
              {t.home.subtitle}
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Button size="lg" asChild className="shadow-lg">
                <a href={getLoginUrl()}>{t.home.getStarted}</a>
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="bg-blue-600 text-white border-blue-700 hover:bg-blue-700 shadow-lg font-semibold"
                onClick={() => navigate('/company-login')}
              >
                {t.nav.signIn.includes('Sign') ? 'Company Login (PIN)' : 'Connexion Société (PIN)'}
              </Button>
              <Button size="lg" className="bg-gradient-to-r from-yellow-100 to-amber-100 text-gray-900 border-yellow-300 hover:from-yellow-200 hover:to-amber-200 shadow-lg font-semibold" onClick={() => {
                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
              }}>
                {t.home.learnMore}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container py-16 bg-yellow-50/50">
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-primary">9+</CardTitle>
              <CardDescription>{t.home.companiesCount}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t.home.companiesDesc}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-accent">15%</CardTitle>
              <CardDescription>{t.home.regulatoryFee}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t.home.regulatoryFeeDesc}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-primary">{t.home.realTimeMonitoring}</CardTitle>
              <CardDescription>{t.home.monitoringLabel}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t.home.monitoringDesc}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container py-16 bg-amber-50/30">
        <div className="text-center space-y-4 mb-12">
          <h3 className="text-3xl font-bold text-foreground">{t.home.featuresTitle}</h3>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t.home.featuresSubtitle}
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title}>
                <CardHeader>
                  <Icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* About ARSP Section */}
      <section className="container py-16 bg-yellow-50/50">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl">{t.home.aboutTitle}</CardTitle>
            <CardDescription>{t.home.aboutSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-foreground">{t.home.aboutText1}</p>
            <p className="text-foreground">{t.home.aboutText2}</p>
            <p className="text-foreground">{t.home.aboutText3}</p>
          </CardContent>
        </Card>
      </section>

      {/* Footer with DIVALASER Credit */}
      <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 mt-20">
        <div className="container py-8 space-y-6">
          <div className="flex items-center justify-center gap-3 pb-4 border-b">
            <img src="/divalaser-logo.png" alt="DIVALASER" className="h-8" />
            <div className="text-center">
              <p className="font-semibold text-foreground">DIVALASER SOFTWARE SOLUTION</p>
              <p className="text-sm text-muted-foreground">Developed by Bertin Tshisuaka</p>
            </div>
          </div>
          <div className="text-center text-sm text-muted-foreground">
            <p>© 2025 ARSP - Agence de Régulation du Secteur Privé</p>
            <p className="mt-2">{t.home.footer}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
