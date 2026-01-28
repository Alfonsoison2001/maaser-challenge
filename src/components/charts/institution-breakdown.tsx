'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatPercentage } from '@/lib/format';
import { Institution } from '@/types';

interface InstitutionBreakdownProps {
  data: Array<{
    institution: Institution;
    amount: number;
    percentage: number;
  }>;
  title?: string;
}

const COLORS = ['#10B981', '#06B6D4', '#8B5CF6', '#F59E0B', '#EC4899', '#6366F1'];

export function InstitutionBreakdown({
  data,
  title = 'A dónde fue mi dinero',
}: InstitutionBreakdownProps) {
  const sortedData = [...data].sort((a, b) => b.amount - a.amount);
  const total = data.reduce((sum, d) => sum + d.amount, 0);

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedData.map((item, index) => {
            const percentage = total > 0 ? (item.amount / total) * 100 : 0;
            const color = COLORS[index % COLORS.length];

            return (
              <div key={item.institution.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-sm font-medium text-foreground">
                      {item.institution.name}
                    </span>
                  </div>
                  <span className="text-sm tabular-nums text-muted-foreground">
                    {formatCurrency(item.amount)}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Total */}
        <div className="mt-6 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Total</span>
            <span className="text-base font-bold tabular-nums">{formatCurrency(total)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
