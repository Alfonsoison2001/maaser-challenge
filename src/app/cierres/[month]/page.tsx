'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DistributionPieChart } from '@/components/charts/distribution-pie-chart';
import { getClosureByMonth, getInstitutionById } from '@/data/mock-data';
import { INSTITUTION_CATEGORIES } from '@/types';
import { formatCurrency, formatMonth, formatPercentage } from '@/lib/format';
import { ArrowLeft, Calendar, Users, Building2, CheckCircle2 } from 'lucide-react';

const COLORS = ['#10B981', '#06B6D4', '#8B5CF6', '#F59E0B', '#EC4899', '#6366F1'];

export default function CierreDetailPage() {
  const params = useParams();
  const month = params.month as string;

  const closure = useMemo(() => {
    return getClosureByMonth(month);
  }, [month]);

  const distributionData = useMemo(() => {
    if (!closure) return [];

    return closure.allocations.map(a => {
      const institution = getInstitutionById(a.institutionId);
      return {
        institution: institution!,
        amount: a.amount,
        percentage: a.percentage,
      };
    }).filter(d => d.institution).sort((a, b) => b.amount - a.amount);
  }, [closure]);

  if (!closure) {
    return (
      <AppLayout title="Cierre no encontrado">
        <div className="p-4 lg:p-8">
          <Link href="/cierres">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Volver a cierres
            </Button>
          </Link>
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No se encontró el cierre para este mes.
            </p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`Cierre ${formatMonth(month)}`}>
      <div className="p-4 lg:p-8 space-y-6">
        {/* Back Button */}
        <Link href="/cierres">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Volver a cierres
          </Button>
        </Link>

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {formatMonth(month)}
            </h1>
            <p className="text-muted-foreground mt-1">
              Cierre mensual de donaciones
            </p>
          </div>
          {closure.isPublished && (
            <Badge className="bg-primary/10 text-primary border-0 gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Publicado
            </Badge>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/10">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total recaudado</p>
                  <p className="text-2xl font-bold tabular-nums">
                    {formatCurrency(closure.totalAmount)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/10">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Participantes</p>
                  <p className="text-2xl font-bold tabular-nums">
                    {closure.participantsCount}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Note */}
        {closure.note && (
          <Card className="border-0 shadow-sm bg-muted/50">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground italic">
                "{closure.note}"
              </p>
            </CardContent>
          </Card>
        )}

        {/* Distribution Chart */}
        <DistributionPieChart
          data={distributionData}
          title="Distribución entre instituciones"
        />

        {/* Detailed Breakdown */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />
              Detalle de asignaciones
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {distributionData.map((item, index) => (
              <div
                key={item.institution.id}
                className="flex items-center justify-between p-4 bg-muted/50 rounded-xl"
              >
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
                  <p className="font-bold tabular-nums">
                    {formatCurrency(item.amount)}
                  </p>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {formatPercentage(item.percentage)}
                  </p>
                </div>
              </div>
            ))}

            {/* Total */}
            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <span className="font-medium text-muted-foreground">Total</span>
                <span className="text-lg font-bold tabular-nums">
                  {formatCurrency(closure.totalAmount)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
