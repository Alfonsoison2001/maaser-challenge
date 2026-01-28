'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/auth-context';
import { DistributionPieChart } from '@/components/charts/distribution-pie-chart';
import {
  calculateUserImpactByInstitution,
  getInstitutionById,
  calculateUserTotal,
} from '@/data/mock-data';
import { INSTITUTION_CATEGORIES } from '@/types';
import { formatCurrency, formatPercentage } from '@/lib/format';
import { ArrowLeft, Building2, TrendingUp, PieChart } from 'lucide-react';

const COLORS = ['#10B981', '#06B6D4', '#8B5CF6', '#F59E0B', '#EC4899', '#6366F1'];

export default function MiImpactoPage() {
  const { user } = useAuth();

  const impactData = useMemo(() => {
    if (!user) return [];

    const impactMap = calculateUserImpactByInstitution(user.id);
    const result: Array<{
      institution: any;
      amount: number;
      percentage: number;
    }> = [];

    const total = Array.from(impactMap.values()).reduce((sum, v) => sum + v, 0);

    impactMap.forEach((amount, institutionId) => {
      const institution = getInstitutionById(institutionId);
      if (institution) {
        result.push({
          institution,
          amount: Math.round(amount),
          percentage: total > 0 ? (amount / total) * 100 : 0,
        });
      }
    });

    return result.sort((a, b) => b.amount - a.amount);
  }, [user]);

  const totalDonated = useMemo(() => {
    if (!user) return 0;
    return calculateUserTotal(user.id);
  }, [user]);

  const totalImpact = useMemo(() => {
    return impactData.reduce((sum, d) => sum + d.amount, 0);
  }, [impactData]);

  if (!user) return null;

  return (
    <AppLayout title="Mi Impacto">
      <div className="p-4 lg:p-8 space-y-6">
        {/* Back Button */}
        <Link href="/personal">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Volver a mi perfil
          </Button>
        </Link>

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Mi Impacto
          </h1>
          <p className="text-muted-foreground mt-1">
            Así se distribuyó tu dinero entre las instituciones
          </p>
        </div>

        {/* Summary Card */}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-primary/5 to-emerald-500/5">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <PieChart className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Tu contribución total se distribuyó en
                </p>
                <p className="text-2xl font-bold">
                  {impactData.length} instituciones
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <DistributionPieChart
          data={impactData}
          title="Distribución de tu impacto"
        />

        {/* Detailed Breakdown */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">
              Detalle por institución
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {impactData.map((item, index) => (
              <div
                key={item.institution.id}
                className="p-4 bg-muted/50 rounded-xl"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <div>
                      <p className="font-medium">{item.institution.name}</p>
                      <Badge variant="outline" className="mt-1 text-xs">
                        {INSTITUTION_CATEGORIES[item.institution.category as keyof typeof INSTITUTION_CATEGORIES]}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold tabular-nums text-primary">
                      {formatCurrency(item.amount)}
                    </p>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      {formatPercentage(item.percentage)}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {item.institution.description}
                </p>
              </div>
            ))}

            {/* Total */}
            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <span className="font-medium text-muted-foreground">
                  Total distribuido
                </span>
                <span className="text-lg font-bold tabular-nums">
                  {formatCurrency(totalImpact)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="border-0 shadow-sm bg-muted/50">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <Building2 className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="text-sm text-muted-foreground">
                <p>
                  La distribución se calcula proporcionalmente a tu donación
                  mensual sobre el total recaudado cada mes, aplicado a la
                  asignación de cada institución.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
