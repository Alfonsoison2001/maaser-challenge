'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getPublishedClosures, mockClosures } from '@/data/mock-data';
import { formatCurrency, formatMonth } from '@/lib/format';
import { Calendar, Users, ChevronRight, Clock } from 'lucide-react';

export default function CierresPage() {
  const publishedClosures = useMemo(() => {
    return getPublishedClosures().reverse(); // Most recent first
  }, []);

  const pendingClosures = useMemo(() => {
    return mockClosures.filter(c => !c.isPublished);
  }, []);

  const totalHistorico = useMemo(() => {
    return publishedClosures.reduce((sum, c) => sum + c.totalAmount, 0);
  }, [publishedClosures]);

  return (
    <AppLayout title="Cierres">
      <div className="p-4 lg:p-8 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Cierres Mensuales
          </h1>
          <p className="text-muted-foreground mt-1">
            Historial de distribuciones mensuales
          </p>
        </div>

        {/* Summary Card */}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-primary/5 to-emerald-500/5">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Total recaudado en {publishedClosures.length} meses
                </p>
                <p className="text-2xl font-bold tabular-nums">
                  {formatCurrency(totalHistorico)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Closures */}
        {pendingClosures.length > 0 && (
          <div>
            <h2 className="text-base font-medium mb-3 flex items-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4" />
              Pendientes de publicar
            </h2>
            <div className="space-y-3">
              {pendingClosures.map((closure) => (
                <Card
                  key={closure.id}
                  className="border-0 shadow-sm bg-muted/50"
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-muted">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{formatMonth(closure.month)}</p>
                          <p className="text-sm text-muted-foreground">
                            Pendiente de cierre
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-muted-foreground">
                        Pendiente
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Published Closures */}
        <div>
          <h2 className="text-base font-medium mb-3">
            Cierres publicados
          </h2>
          <div className="space-y-3">
            {publishedClosures.map((closure) => (
              <Link key={closure.id} href={`/cierres/${closure.month}`}>
                <Card className="border-0 shadow-sm card-hover cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Calendar className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{formatMonth(closure.month)}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {closure.participantsCount} participantes
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="font-bold tabular-nums text-primary">
                            {formatCurrency(closure.totalAmount)}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
