'use client';

import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMonthShort, formatMonth } from '@/lib/format';
import { ParticipantTrendItem } from '@/data/mock-data';

interface ParticipantsChartProps {
  data: ParticipantTrendItem[];
  title?: string;
}

export function ParticipantsChart({
  data,
  title = 'Tendencia de participantes',
}: ParticipantsChartProps) {
  const chartData = data.map(d => ({
    month: formatMonthShort(d.month),
    fullMonth: formatMonth(d.month),
    total: d.total,
    new: d.new,
    returning: d.returning,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-border">
          <p className="text-xs text-muted-foreground mb-2">{data.fullMonth}</p>
          <div className="space-y-1">
            <p className="text-sm">
              <span className="inline-block w-3 h-3 rounded mr-2" style={{ backgroundColor: '#8B5CF6' }} />
              <span className="font-medium">{data.new}</span>
              <span className="text-muted-foreground"> nuevos</span>
            </p>
            <p className="text-sm">
              <span className="inline-block w-3 h-3 rounded mr-2" style={{ backgroundColor: '#10B981' }} />
              <span className="font-medium">{data.returning}</span>
              <span className="text-muted-foreground"> recurrentes</span>
            </p>
            <p className="text-sm font-semibold pt-1 border-t border-border mt-1">
              Total: {data.total}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#6b7280' }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#6b7280' }}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                height={36}
                formatter={(value) => (
                  <span className="text-xs text-muted-foreground">
                    {value === 'new' ? 'Nuevos' : 'Recurrentes'}
                  </span>
                )}
              />
              <Bar
                dataKey="returning"
                name="returning"
                stackId="participants"
                fill="#10B981"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="new"
                name="new"
                stackId="participants"
                fill="#8B5CF6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
