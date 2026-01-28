'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/app-layout';
import { KPICard } from '@/components/kpi-card';
import { MaaserCalculator } from '@/components/maaser-calculator';
import { DonationChart } from '@/components/charts/donation-chart';
import { InstitutionBreakdown } from '@/components/charts/institution-breakdown';
import { FilterBar } from '@/components/filters/filter-bar';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/context/auth-context';
import {
  getDonationsByUserFiltered,
  calculateStreakFiltered,
  calculateUserTotalFiltered,
  calculateUserImpactByInstitution,
  getInstitutionById,
  getAvailableMonths,
  DataFilters,
} from '@/data/mock-data';
import { formatCurrency, formatMonth } from '@/lib/format';
import {
  TrendingUp,
  Flame,
  Target,
  ChevronRight,
  History,
  PieChart,
} from 'lucide-react';

export default function PersonalPage() {
  const { user } = useAuth();
  const [personalGoal, setPersonalGoal] = useState<number | undefined>(undefined);
  const [filters, setFilters] = useState<DataFilters>({});

  const availableMonths = useMemo(() => getAvailableMonths(), []);
  const currentMonth = availableMonths[availableMonths.length - 1];

  const userDonations = useMemo(() => {
    if (!user) return [];
    return getDonationsByUserFiltered(user.id, filters);
  }, [user, filters]);

  const stats = useMemo(() => {
    if (!user) return null;

    const totalDonated = calculateUserTotalFiltered(user.id, filters);
    const streak = calculateStreakFiltered(user.id, filters);

    // Get current month from filter or use default
    const effectiveEndMonth = filters.endMonth || currentMonth;
    const currentMonthDonation = userDonations.find(d => d.month === effectiveEndMonth)?.amount || 0;

    // Calculate previous month for trend
    const monthIndex = availableMonths.indexOf(effectiveEndMonth);
    const previousMonth = monthIndex > 0 ? availableMonths[monthIndex - 1] : null;
    const previousMonthDonation = previousMonth
      ? userDonations.find(d => d.month === previousMonth)?.amount || 0
      : 0;
    const trend = previousMonthDonation > 0
      ? ((currentMonthDonation - previousMonthDonation) / previousMonthDonation) * 100
      : 0;

    return {
      totalDonated,
      streak,
      currentMonthDonation,
      trend,
      monthsParticipated: userDonations.length,
      currentMonth: effectiveEndMonth,
    };
  }, [user, userDonations, filters, currentMonth, availableMonths]);

  const chartData = useMemo(() => {
    return userDonations
      .map(d => ({ month: d.month, amount: d.amount }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [userDonations]);

  const institutionImpact = useMemo(() => {
    if (!user) return [];
    const impactMap = calculateUserImpactByInstitution(user.id);
    const result: Array<{ institution: any; amount: number; percentage: number }> = [];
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

    return result.sort((a, b) => b.amount - a.amount).slice(0, 5);
  }, [user]);

  const goalProgress = personalGoal && stats
    ? Math.min(100, (stats.currentMonthDonation / personalGoal) * 100)
    : null;

  if (!user || !stats) {
    return null;
  }

  return (
    <AppLayout title="Mi Perfil">
      <div className="p-4 lg:p-8 space-y-6">
        {/* Welcome Message */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Hola, {user.name.split(' ')[0]}
          </h1>
          <p className="text-muted-foreground mt-1">
            Tu impacto en la comunidad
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
            title="Total donado"
            value={formatCurrency(stats.totalDonated)}
            subtitle={`${stats.monthsParticipated} meses`}
            icon={<TrendingUp className="w-5 h-5" />}
            variant="accent"
          />
          <KPICard
            title={filters.endMonth ? formatMonth(filters.endMonth) : 'Este mes'}
            value={formatCurrency(stats.currentMonthDonation)}
            icon={<Target className="w-5 h-5" />}
            trend={stats.trend !== 0 ? {
              value: Math.round(stats.trend),
              isPositive: stats.trend > 0,
            } : undefined}
          />
          <KPICard
            title="Racha"
            value={`${stats.streak} meses`}
            subtitle="consecutivos"
            icon={<Flame className="w-5 h-5" />}
            variant="dark"
          />
          <KPICard
            title="Participación"
            value={`${stats.monthsParticipated}`}
            subtitle="meses totales"
            icon={<History className="w-5 h-5" />}
          />
        </div>

        {/* Goal Progress (if set) */}
        {personalGoal && (
          <Card className="border-0 shadow-sm bg-gradient-to-r from-primary/5 to-emerald-500/5">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Meta personal</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatCurrency(stats.currentMonthDonation)} / {formatCurrency(personalGoal)}
                </span>
              </div>
              <Progress value={goalProgress || 0} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {goalProgress && goalProgress >= 100
                  ? '¡Meta alcanzada este mes!'
                  : `${Math.round(goalProgress || 0)}% de tu meta mensual`}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Donation Chart */}
            <DonationChart
              data={chartData}
              title={`Mis donaciones ${filters.startMonth || filters.endMonth ? '(filtrado)' : '2024'}`}
            />

            {/* Institution Breakdown */}
            <InstitutionBreakdown
              data={institutionImpact}
              title="A dónde fue mi dinero"
            />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Quick Links */}
            <div className="grid grid-cols-2 gap-3">
              <Link href="/historial">
                <Card className="border-0 shadow-sm card-hover cursor-pointer">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <History className="w-4 h-4 text-primary" />
                      </div>
                      <span className="font-medium text-sm">Historial</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </CardContent>
                </Card>
              </Link>
              <Link href="/mi-impacto">
                <Card className="border-0 shadow-sm card-hover cursor-pointer">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <PieChart className="w-4 h-4 text-primary" />
                      </div>
                      <span className="font-medium text-sm">Mi impacto</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Maaser Calculator */}
            <MaaserCalculator
              onSetGoal={setPersonalGoal}
              currentGoal={personalGoal}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
