'use client';

import { useMemo } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  getActiveInstitutions,
  getPublishedClosures,
  getInstitutionById,
  getInstitutionHistoricalTotal,
} from '@/data/mock-data';
import { INSTITUTION_CATEGORIES } from '@/types';
import { formatCurrency } from '@/lib/format';
import { Building2, TrendingUp, Heart, History } from 'lucide-react';

const CATEGORY_COLORS: Record<string, string> = {
  educacion: 'bg-blue-100 text-blue-700',
  salud: 'bg-red-100 text-red-700',
  comunidad: 'bg-green-100 text-green-700',
  social: 'bg-purple-100 text-purple-700',
  religion: 'bg-amber-100 text-amber-700',
  otro: 'bg-gray-100 text-gray-700',
};

export default function InstitucionesPage() {
  const institutions = useMemo(() => {
    return getActiveInstitutions();
  }, []);

  const recentlySupported = useMemo(() => {
    const closures = getPublishedClosures();
    const latestClosure = closures[closures.length - 1];

    if (!latestClosure) return [];

    return latestClosure.allocations
      .map(a => ({
        institution: getInstitutionById(a.institutionId),
        amount: a.amount,
      }))
      .filter(a => a.institution)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 3);
  }, []);

  const totalHistorico = useMemo(() => {
    const closures = getPublishedClosures();
    return closures.reduce((sum, c) => sum + c.totalAmount, 0);
  }, []);

  // Get historical totals for all institutions
  const institutionHistoricalTotals = useMemo(() => {
    const totals = new Map<string, number>();
    institutions.forEach(inst => {
      totals.set(inst.id, getInstitutionHistoricalTotal(inst.id));
    });
    return totals;
  }, [institutions]);

  return (
    <AppLayout title="Instituciones">
      <div className="p-4 lg:p-8 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Instituciones
          </h1>
          <p className="text-muted-foreground mt-1">
            Las organizaciones que apoyamos como comunidad
          </p>
        </div>

        {/* Stats Card */}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-primary/5 to-emerald-500/5">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/10">
                  <Heart className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Total distribuido a instituciones
                  </p>
                  <p className="text-2xl font-bold tabular-nums">
                    {formatCurrency(totalHistorico)}
                  </p>
                </div>
              </div>
              <Badge className="bg-primary/10 text-primary border-0">
                {institutions.length} activas
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Recently Supported */}
        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Apoyadas recientemente
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {recentlySupported.map(({ institution, amount }, index) => (
              <Card
                key={institution!.id}
                className="border-0 shadow-sm card-hover"
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <Badge
                      variant="outline"
                      className={`text-xs ${CATEGORY_COLORS[institution!.category]}`}
                    >
                      {INSTITUTION_CATEGORIES[institution!.category as keyof typeof INSTITUTION_CATEGORIES]}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      #{index + 1}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm mt-2">
                    {institution!.name}
                  </h3>
                  <p className="text-lg font-bold text-primary tabular-nums mt-1">
                    {formatCurrency(amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">último mes</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* All Institutions */}
        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            Todas las instituciones
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {institutions.map((institution) => {
              const historicalTotal = institutionHistoricalTotals.get(institution.id) || 0;
              return (
                <Card
                  key={institution.id}
                  className="border-0 shadow-sm card-hover"
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <Badge
                        variant="outline"
                        className={`text-xs ${CATEGORY_COLORS[institution.category]}`}
                      >
                        {INSTITUTION_CATEGORIES[institution.category as keyof typeof INSTITUTION_CATEGORIES]}
                      </Badge>
                    </div>
                    <h3 className="font-semibold mt-3">
                      {institution.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                      {institution.description}
                    </p>
                    {/* Historical Total */}
                    <div className="mt-4 pt-3 border-t border-border">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <History className="w-3.5 h-3.5" />
                          <span>Total histórico</span>
                        </div>
                        <span className="font-semibold text-sm tabular-nums text-primary">
                          {formatCurrency(historicalTotal)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
