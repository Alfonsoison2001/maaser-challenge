'use client';

import { useMemo } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { KPICard } from '@/components/kpi-card';
import { ParticipantsChart } from '@/components/charts/participants-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  getParticipantStats,
  getParticipantTrend,
  getParticipantsList,
} from '@/data/mock-data';
import { formatCurrency, formatMonth } from '@/lib/format';
import {
  Users,
  UserPlus,
  UserCheck,
  TrendingUp,
  Calendar,
} from 'lucide-react';

export default function ParticipantesPage() {
  const stats = useMemo(() => getParticipantStats(), []);
  const trend = useMemo(() => getParticipantTrend(), []);
  const participants = useMemo(() => getParticipantsList(), []);

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  return (
    <AppLayout title="Participantes">
      <div className="p-4 lg:p-8 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Participantes
          </h1>
          <p className="text-muted-foreground mt-1">
            Métricas de participación en el challenge
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total histórico"
            value={`${stats.totalParticipants}`}
            subtitle="participantes únicos"
            icon={<Users className="w-5 h-5" />}
            variant="accent"
          />
          <KPICard
            title="Activos este mes"
            value={`${stats.activeThisMonth}`}
            subtitle="donaron en diciembre"
            icon={<UserCheck className="w-5 h-5" />}
          />
          <KPICard
            title="Nuevos este mes"
            value={`${stats.newThisMonth}`}
            subtitle="primera donación"
            icon={<UserPlus className="w-5 h-5" />}
            variant="dark"
          />
          <KPICard
            title="Tasa de retención"
            value={`${stats.retentionRate.toFixed(0)}%`}
            subtitle="mes a mes"
            icon={<TrendingUp className="w-5 h-5" />}
            trend={stats.retentionRate >= 75 ? { value: 0, isPositive: true } : undefined}
          />
        </div>

        {/* Participants Trend Chart */}
        <ParticipantsChart
          data={trend}
          title="Tendencia de participantes 2024"
        />

        {/* Participants Table */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Lista de participantes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">Participante</TableHead>
                    <TableHead className="text-center">Meses</TableHead>
                    <TableHead className="text-right">Total donado</TableHead>
                    <TableHead className="text-right">Última donación</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {participants.map((participant, index) => (
                    <TableRow key={participant.user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                              {getInitials(participant.user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">
                              {participant.user.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {participant.user.email}
                            </p>
                          </div>
                          {index === 0 && (
                            <Badge variant="secondary" className="ml-2 bg-amber-100 text-amber-700 text-xs">
                              Top donador
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Calendar className="w-3 h-3 text-muted-foreground" />
                          <span className="tabular-nums">{participant.monthsParticipated}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatCurrency(participant.totalDonated)}
                      </TableCell>
                      <TableCell className="text-right text-sm text-muted-foreground">
                        {formatMonth(participant.lastDonation)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Summary Card */}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-primary/5 to-emerald-500/5">
          <CardContent className="p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">
                  Participación promedio
                </p>
                <p className="text-2xl font-bold tabular-nums">
                  {(participants.reduce((sum, p) => sum + p.monthsParticipated, 0) / participants.length).toFixed(1)} meses
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Donación promedio por participante
                </p>
                <p className="text-2xl font-bold tabular-nums">
                  {formatCurrency(participants.reduce((sum, p) => sum + p.totalDonated, 0) / participants.length)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Total recaudado
                </p>
                <p className="text-2xl font-bold tabular-nums text-primary">
                  {formatCurrency(participants.reduce((sum, p) => sum + p.totalDonated, 0))}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
