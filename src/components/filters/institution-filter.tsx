'use client';

import { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getActiveInstitutions } from '@/data/mock-data';
import { INSTITUTION_CATEGORIES } from '@/types';
import { Building2, X } from 'lucide-react';

interface InstitutionFilterProps {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

export function InstitutionFilter({ selectedIds, onChange }: InstitutionFilterProps) {
  const institutions = useMemo(() => getActiveInstitutions(), []);

  const handleToggle = (institutionId: string) => {
    if (selectedIds.includes(institutionId)) {
      onChange(selectedIds.filter(id => id !== institutionId));
    } else {
      onChange([...selectedIds, institutionId]);
    }
  };

  const handleClear = () => {
    onChange([]);
  };

  const selectedInstitutions = institutions.filter(i => selectedIds.includes(i.id));

  return (
    <div className="flex flex-wrap items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8 gap-2">
            <Building2 className="w-4 h-4" />
            <span>Instituciones</span>
            {selectedIds.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                {selectedIds.length}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel>Filtrar por institución</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {institutions.map(institution => (
            <DropdownMenuCheckboxItem
              key={institution.id}
              checked={selectedIds.includes(institution.id)}
              onCheckedChange={() => handleToggle(institution.id)}
            >
              <div className="flex flex-col">
                <span className="text-sm">{institution.name}</span>
                <span className="text-xs text-muted-foreground">
                  {INSTITUTION_CATEGORIES[institution.category]}
                </span>
              </div>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Selected Chips */}
      {selectedInstitutions.map(institution => (
        <Badge
          key={institution.id}
          variant="secondary"
          className="h-7 gap-1 pl-2 pr-1"
        >
          <span className="text-xs">{institution.name}</span>
          <button
            onClick={() => handleToggle(institution.id)}
            className="ml-1 p-0.5 rounded-full hover:bg-muted-foreground/20"
          >
            <X className="w-3 h-3" />
          </button>
        </Badge>
      ))}

      {selectedIds.length > 1 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClear}
          className="h-7 px-2 text-xs text-muted-foreground"
        >
          Limpiar todo
        </Button>
      )}
    </div>
  );
}
