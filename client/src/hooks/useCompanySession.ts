import { useState, useEffect } from 'react';

export interface CompanySession {
  companyId: number | null;
  companyName: string;
  role: 'company' | 'arsp_admin';
  loginTime: string;
}

export function useCompanySession() {
  const [session, setSession] = useState<CompanySession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sessionData = localStorage.getItem('companySession');
    if (sessionData) {
      try {
        const parsed = JSON.parse(sessionData);
        setSession(parsed);
      } catch (error) {
        console.error('Failed to parse company session:', error);
        localStorage.removeItem('companySession');
      }
    }
    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem('companySession');
    setSession(null);
  };

  const isCompanyUser = session?.role === 'company';
  const isArspAdmin = session?.role === 'arsp_admin';

  return {
    session,
    loading,
    logout,
    isCompanyUser,
    isArspAdmin,
    companyId: session?.companyId,
    companyName: session?.companyName,
  };
}
