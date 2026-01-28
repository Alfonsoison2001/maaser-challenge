'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/auth-context';
import {
  getDonationsByUser,
  getMonthlyTrend,
  calculateUserTotal,
} from '@/data/mock-data';
import { formatCurrency, formatMonth } from '@/lib/format';
import { CheckCircle2, Circle, ArrowLeft, TrendingUp } from 'lucide-react';

export default function HistorialPage() {
  const { user } = useAuth();

  const data = useMemo(() => {
    if (!user) return [];

    const userDonations = getDonationsByUser(user.id);
    const monthlyTrend = getMonthlyTrend();

    return monthlyTrend.map(month => {
      const userDonation = userDonations.find(d => d.month === month.month);
      return {
        month: month.month,
        userDonation: userDonation?.amount || 0,
        communityTotal: month.total,
        participated: !!userDonation,
      };
    }).reverse(); // Most recent first
  }, [user]);

  const totalDonated = useMemo(() => {
    if (!user) return 0;
    return calculateUserTotal(user.id);
  }, [user]);

  const monthsParticipated = useMemo(() => {
    return data.filter(d => d.participated).length;
  }, [data]);

  if (!user) return null;

  return (
    <AppLayout title="Historial">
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
            Mi Historial de Donaciones
          </h1>
          <p className="text-muted-foreground mt-1">
            Registro completo de tu participación
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/10">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total donado</p>
                  <p className="text-xl font-bold tabular-nums">
                    {formatCurrency(totalDonated)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/10">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Meses participados</p>
                  <p className="text-xl font-bold tabular-nums">
                    {monthsParticipated} de {data.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Table */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">
              Detalle por mes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Mobile View */}
            <div className="lg:hidden space-y-3">
              {data.map((row) => (
                <div
                  key={row.month}
                  className="p-4 bg-muted/50 rounded-xl space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{formatMonth(row.month)}</span>
                    {row.participated ? (
                      <Badge variant="secondary" className="bg-primary/10 text-primary">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Participé
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">
                        <Circle className="w-3 h-3 mr-1" />
                        No participé
                      </Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Mi donación</p>
                      <p className="font-medium tabular-nums">
                        {row.userDonation > 0 ? formatCurrency(row.userDonation) : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total comunidad</p>
                      <p className="font-medium tabular-nums">
                        {formatCurrency(row.communityTotal)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop View */}
            <div className="hidden lg:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mes</TableHead>
                    <TableHead className="text-right">Mi donación</TableHead>
                    <TableHead className="text-right">Total comunidad</TableHead>
                    <TableHead className="text-center">Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((row) => (
                    <TableRow key={row.month}>
                      <TableCell className="font-medium">
                        {formatMonth(row.month)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {row.userDonation > 0 ? formatCurrency(row.userDonation) : '-'}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {formatCurrency(row.communityTotal)}
                      </TableCell>
                      <TableCell className="text-center">
                        {row.participated ? (
                          <CheckCircle2 className="w-5 h-5 text-primary inline-block" />
                        ) : (
                          <Circle className="w-5 h-5 text-muted-foreground/50 inline-block" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
