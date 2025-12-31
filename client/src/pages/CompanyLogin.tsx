import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Building2, Lock } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

export default function CompanyLogin() {
  const [pin, setPin] = useState("");
  const [, setLocation] = useLocation();
  const { language } = useLanguage();

  const loginMutation = trpc.companies.loginWithPin.useMutation({
    onSuccess: (data) => {
      // Store session data (company or ARSP admin)
      const sessionData = {
        companyId: data.companyId,
        companyName: data.companyName,
        role: data.role || 'company',
        loginTime: new Date().toISOString()
      };
      localStorage.setItem('companySession', JSON.stringify(sessionData));
      toast.success(language === "en" ? `Welcome ${data.companyName}!` : `Bienvenue ${data.companyName}!`);
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast.error(error.message);
      setPin("");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      toast.error(language === "en" ? "PIN must be 4 digits" : "Le PIN doit contenir 4 chiffres");
      return;
    }
    loginMutation.mutate({ pin });
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 4);
    setPin(value);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <Building2 className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">
            {language === "en" ? "Company Login" : "Connexion Société"}
          </CardTitle>
          <CardDescription>
            {language === "en" 
              ? "Enter your 4-digit PIN to access your dashboard" 
              : "Entrez votre code PIN à 4 chiffres pour accéder à votre tableau de bord"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="pin" className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                {language === "en" ? "4-Digit PIN" : "Code PIN à 4 chiffres"}
              </Label>
              <Input
                id="pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={handlePinChange}
                placeholder="••••"
                className="text-center text-2xl tracking-widest font-bold"
                autoFocus
                required
              />
              <p className="text-xs text-muted-foreground text-center">
                {language === "en" 
                  ? "Enter the PIN provided by ARSP" 
                  : "Entrez le PIN fourni par l'ARSP"}
              </p>
            </div>
            <Button 
              type="submit" 
              className="w-full" 
              size="lg"
              disabled={loginMutation.isPending || pin.length !== 4}
            >
              {loginMutation.isPending 
                ? (language === "en" ? "Logging in..." : "Connexion...") 
                : (language === "en" ? "Access Dashboard" : "Accéder au tableau de bord")}
            </Button>
          </form>
          <div className="mt-6 pt-6 border-t text-center">
            <p className="text-sm text-muted-foreground">
              {language === "en" 
                ? "For ARSP administrators:" 
                : "Pour les administrateurs ARSP :"}
            </p>
            <Button 
              variant="link" 
              onClick={() => setLocation("/")}
              className="text-primary"
            >
              {language === "en" ? "Admin Login" : "Connexion administrateur"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
