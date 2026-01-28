'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/app-layout';
import { KPICard } from '@/components/kpi-card';
import { CommunityTrendChart } from '@/components/charts/community-trend-chart';
import { DistributionPieChart } from '@/components/charts/distribution-pie-chart';
import { FilterBar } from '@/components/filters/filter-bar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  getCommunityTotalFiltered,
  getCurrentMonthTotalFiltered,
  getMonthlyTrendFiltered,
  getPublishedClosures,
  getInstitutionById,
  getInstitutionHistoricalTotals,
  mockUsers,
  DataFilters,
} from '@/data/mock-data';
import { formatCurrency, formatMonth } from '@/lib/format';
import {
  TrendingUp,
  Users,
  Calendar,
  ChevronRight,
  Building2,
  UserPlus,
} from 'lucide-react';

export default function ComunidadPage() {
  const [filters, setFilters] = useState<DataFilters>({});

  const stats = useMemo(() => {
    const totalDonated = getCommunityTotalFiltered(filters);
    const { month: currentMonth, total: currentMonthTotal } = getCurrentMonthTotalFiltered(filters);
    const monthlyTrend = getMonthlyTrendFiltered(filters);

    // Calculate previous month total for trend
    const prevMonthTotal = monthlyTrend.length >= 2
      ? monthlyTrend[monthlyTrend.length - 2].total
      : 0;
    const trend = prevMonthTotal > 0
      ? ((currentMonthTotal - prevMonthTotal) / prevMonthTotal) * 100
      : 0;

    // Calculate average donation
    const totalParticipants = mockUsers.filter(u => !u.isAdmin).length;
    const currentMonthParticipants = monthlyTrend.length > 0
      ? monthlyTrend[monthlyTrend.length - 1].participants
      : 0;
    const averageDonation = currentMonthParticipants > 0
      ? currentMonthTotal / currentMonthParticipants
      : 0;

    return {
      totalDonated,
      currentMonthTotal,
      currentMonth,
      trend,
      totalParticipants,
      currentMonthParticipants,
      averageDonation,
    };
  }, [filters]);

  const monthlyTrendData = useMemo(() => {
    return getMonthlyTrendFiltered(filters);
  }, [filters]);

  const latestClosure = useMemo(() => {
    const closures = getPublishedClosures();
    return closures[closures.length - 1];
  }, []);

  const distributionData = useMemo(() => {
    if (!latestClosure) return [];

    return latestClosure.allocations.map(a => {
      const institution = getInstitutionById(a.institutionId);
      return {
        institution: institution!,
        amount: a.amount,
        percentage: a.percentage,
      };
    }).filter(d => d.institution);
  }, [latestClosure]);

  const institutionTotals = useMemo(() => {
    return getInstitutionHistoricalTotals();
  }, []);

  const maxInstitutionAmount = institutionTotals.length > 0
    ? institutionTotals[0].totalAmount
    : 0;

  return (
    <AppLayout title="Comunidad">
      <div className="p-4 lg:p-8 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Perfil Comunitario
          </h1>
          <p className="text-muted-foreground mt-1">
            El impacto de todos juntos
          </p>
        </div>

        {/* Filters */}
        <FilterBar
          filters={filters}
          onFiltersChange={setFilters}
          showInstitutionFilter={false}
        />

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total histórico"
            value={formatCurrency(stats.totalDonated)}
            subtitle="en el período"
            icon={<TrendingUp className="w-5 h-5" />}
            variant="accent"
          />
          <KPICard
            title={filters.endMonth ? formatMonth(filters.endMonth) : 'Este mes'}
            value={formatCurrency(stats.currentMonthTotal)}
            icon={<Calendar className="w-5 h-5" />}
            trend={stats.trend !== 0 ? {
              value: Math.round(stats.trend),
              isPositive: stats.trend > 0,
            } : undefined}
          />
          <KPICard
            title="Participantes"
            value={`${stats.currentMonthParticipants}`}
            subtitle="activos"
            icon={<Users className="w-5 h-5" />}
          />
          <KPICard
            title="Promedio"
            value={formatCurrency(stats.averageDonation)}
            subtitle="por persona"
            icon={<Building2 className="w-5 h-5" />}
            variant="dark"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Monthly Trend */}
          <CommunityTrendChart
            data={monthlyTrendData}
            title="Tendencia mensual"
            type="bar"
          />

          {/* Distribution */}
          <DistributionPieChart
            data={distributionData}
            title="Distribución del último mes"
          />
        </div>

        {/* Institution Impact Section */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                Impacto por Institución (Histórico)
              </CardTitle>
              <Link href="/instituciones">
                <Button variant="ghost" size="sm" className="text-primary">
                  Ver todas
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {institutionTotals.map((item) => (
                <div key={item.institution.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">
                        {item.institution.name}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {item.monthCount} meses
                      </Badge>
                    </div>
                    <span className="font-semibold text-sm tabular-nums">
                      {formatCurrency(item.totalAmount)}
                    </span>
                  </div>
                  <Progress
                    value={(item.totalAmount / maxInstitutionAmount) * 100}
                    className="h-2"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Latest Closure Card */}
        {latestClosure && (
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-medium">
                  Último cierre publicado
                </CardTitle>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {formatMonth(latestClosure.month)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-2xl font-bold tabular-nums">
                    {formatCurrency(latestClosure.totalAmount)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {latestClosure.participantsCount} participantes
                  </p>
                </div>
                <Link href={`/cierres/${latestClosure.month}`}>
                  <Button variant="outline" className="w-full sm:w-auto">
                    Ver detalle
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
              {latestClosure.note && (
                <p className="mt-4 text-sm text-muted-foreground italic">
                  "{latestClosure.note}"
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Quick Links */}
        <div className="grid sm:grid-cols-3 gap-4">
          <Link href="/participantes">
            <Card className="border-0 shadow-sm card-hover cursor-pointer bg-gradient-to-br from-primary/5 to-primary/10">
              <CardContent className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <UserPlus className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Ver participantes</p>
                    <p className="text-sm text-muted-foreground">
                      Métricas y tendencias
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
          <Link href="/cierres">
            <Card className="border-0 shadow-sm card-hover cursor-pointer">
              <CardContent className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Calendar className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Ver todos los cierres</p>
                    <p className="text-sm text-muted-foreground">
                      Historial completo
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
          <Link href="/instituciones">
            <Card className="border-0 shadow-sm card-hover cursor-pointer">
              <CardContent className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Instituciones</p>
                    <p className="text-sm text-muted-foreground">
                      A dónde va tu dinero
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
