'use client';

import { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'dark' | 'accent';
  className?: string;
}

export function KPICard({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = 'default',
  className,
}: KPICardProps) {
  return (
    <Card
      className={cn(
        'overflow-hidden border-0 shadow-sm card-hover',
        variant === 'dark' && 'bg-[#1F2A37] text-white',
        variant === 'accent' && 'bg-gradient-to-br from-primary to-emerald-600 text-white',
        className
      )}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p
              className={cn(
                'text-sm font-medium',
                variant === 'default' ? 'text-muted-foreground' : 'text-white/80'
              )}
            >
              {title}
            </p>
            <p
              className={cn(
                'text-2xl font-bold tracking-tight tabular-nums',
                variant === 'default' ? 'text-foreground' : 'text-white'
              )}
            >
              {value}
            </p>
            {subtitle && (
              <p
                className={cn(
                  'text-xs',
                  variant === 'default' ? 'text-muted-foreground' : 'text-white/70'
                )}
              >
                {subtitle}
              </p>
            )}
            {trend && (
              <div className="flex items-center gap-1 mt-1">
                <span
                  className={cn(
                    'text-xs font-medium',
                    trend.isPositive ? 'text-primary' : 'text-amber-500'
                  )}
                >
                  {trend.isPositive ? '+' : ''}{trend.value}%
                </span>
                <span
                  className={cn(
                    'text-xs',
                    variant === 'default' ? 'text-muted-foreground' : 'text-white/60'
                  )}
                >
                  vs mes anterior
                </span>
              </div>
            )}
          </div>
          {icon && (
            <div
              className={cn(
                'p-2 rounded-xl',
                variant === 'default' ? 'bg-primary/10 text-primary' : 'bg-white/20 text-white'
              )}
            >
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
