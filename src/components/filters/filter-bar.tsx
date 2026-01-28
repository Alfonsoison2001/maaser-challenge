'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DateRangeFilter } from './date-range-filter';
import { InstitutionFilter } from './institution-filter';
import { DataFilters } from '@/data/mock-data';
import { RotateCcw } from 'lucide-react';

interface FilterBarProps {
  filters: DataFilters;
  onFiltersChange: (filters: DataFilters) => void;
  showInstitutionFilter?: boolean;
}

export function FilterBar({
  filters,
  onFiltersChange,
  showInstitutionFilter = false,
}: FilterBarProps) {
  const handleStartMonthChange = (startMonth: string | undefined) => {
    onFiltersChange({ ...filters, startMonth });
  };

  const handleEndMonthChange = (endMonth: string | undefined) => {
    onFiltersChange({ ...filters, endMonth });
  };

  const handleInstitutionChange = (institutionIds: string[]) => {
    onFiltersChange({
      ...filters,
      institutionIds: institutionIds.length > 0 ? institutionIds : undefined,
    });
  };

  const handleClearAll = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = filters.startMonth || filters.endMonth || (filters.institutionIds && filters.institutionIds.length > 0);

  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-4">
        <div className="flex flex-col gap-4">
          {/* Date Range Filter */}
          <DateRangeFilter
            startMonth={filters.startMonth}
            endMonth={filters.endMonth}
            onStartMonthChange={handleStartMonthChange}
            onEndMonthChange={handleEndMonthChange}
          />

          {/* Institution Filter (optional) */}
          {showInstitutionFilter && (
            <InstitutionFilter
              selectedIds={filters.institutionIds || []}
              onChange={handleInstitutionChange}
            />
          )}

          {/* Clear All Button */}
          {hasActiveFilters && (
            <div className="flex justify-end pt-2 border-t border-border">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearAll}
                className="h-8 gap-2 text-muted-foreground"
              >
                <RotateCcw className="w-3 h-3" />
                Limpiar filtros
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
