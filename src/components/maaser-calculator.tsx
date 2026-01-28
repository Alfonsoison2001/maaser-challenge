'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, Target, Info } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface MaaserCalculatorProps {
  onSetGoal?: (amount: number) => void;
  currentGoal?: number;
}

export function MaaserCalculator({ onSetGoal, currentGoal }: MaaserCalculatorProps) {
  const [income, setIncome] = useState<string>('');
  const [incomeType, setIncomeType] = useState<'bruto' | 'neto'>('neto');
  const [deductions, setDeductions] = useState<string>('');
  const [percentage, setPercentage] = useState<number>(10);

  const incomeNum = parseFloat(income.replace(/,/g, '')) || 0;
  const deductionsNum = parseFloat(deductions.replace(/,/g, '')) || 0;

  // Calculate base for maaser
  const baseIncome = incomeType === 'bruto'
    ? incomeNum * 0.65 // Approximate net after taxes
    : incomeNum;

  const netAfterDeductions = Math.max(0, baseIncome - deductionsNum);
  const suggestedMonthly = Math.round(netAfterDeductions * (percentage / 100));
  const annualProjection = suggestedMonthly * 12;

  const handleIncomeChange = (value: string) => {
    // Allow only numbers and commas
    const cleaned = value.replace(/[^\d,]/g, '');
    setIncome(cleaned);
  };

  const handleDeductionsChange = (value: string) => {
    const cleaned = value.replace(/[^\d,]/g, '');
    setDeductions(cleaned);
  };

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Calculator className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Calculadora de Maaser</CardTitle>
              <CardDescription>Calcula tu aporte sugerido</CardDescription>
            </div>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="w-4 h-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="text-sm">
                  Esta calculadora es privada y opcional. Te ayuda a calcular un
                  monto basado en tus ingresos. Nadie más puede ver estos datos.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Income Type */}
        <div className="space-y-2">
          <Label>Tipo de ingreso</Label>
          <Tabs
            value={incomeType}
            onValueChange={(v) => setIncomeType(v as 'bruto' | 'neto')}
            className="w-full"
          >
            <TabsList className="w-full">
              <TabsTrigger value="neto" className="flex-1">Neto</TabsTrigger>
              <TabsTrigger value="bruto" className="flex-1">Bruto</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Monthly Income */}
        <div className="space-y-2">
          <Label htmlFor="income">Ingreso mensual (MXN)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              $
            </span>
            <Input
              id="income"
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={income}
              onChange={(e) => handleIncomeChange(e.target.value)}
              className="pl-7 h-11"
            />
          </div>
        </div>

        {/* Deductions (optional) */}
        <div className="space-y-2">
          <Label htmlFor="deductions" className="flex items-center gap-2">
            Gastos deducibles
            <span className="text-xs text-muted-foreground font-normal">(opcional)</span>
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              $
            </span>
            <Input
              id="deductions"
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={deductions}
              onChange={(e) => handleDeductionsChange(e.target.value)}
              className="pl-7 h-11"
            />
          </div>
        </div>

        {/* Percentage Slider */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Porcentaje</Label>
            <span className="text-sm font-semibold text-primary">{percentage}%</span>
          </div>
          <Slider
            value={[percentage]}
            onValueChange={(v) => setPercentage(v[0])}
            min={1}
            max={20}
            step={1}
            className="py-2"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <button
              onClick={() => setPercentage(10)}
              className={`px-2 py-1 rounded-md transition-colors ${
                percentage === 10 ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted'
              }`}
            >
              10% Maaser
            </button>
            <button
              onClick={() => setPercentage(20)}
              className={`px-2 py-1 rounded-md transition-colors ${
                percentage === 20 ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted'
              }`}
            >
              20% Jómish
            </button>
          </div>
        </div>

        {/* Results */}
        {incomeNum > 0 && (
          <div className="p-4 bg-muted/50 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Maaser sugerido</span>
              <span className="text-lg font-bold text-primary tabular-nums">
                {formatCurrency(suggestedMonthly)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Proyección anual</span>
              <span className="text-sm font-medium tabular-nums">
                {formatCurrency(annualProjection)}
              </span>
            </div>
          </div>
        )}

        {/* Set as Goal Button */}
        {incomeNum > 0 && onSetGoal && (
          <Button
            variant={currentGoal === suggestedMonthly ? 'secondary' : 'default'}
            className="w-full"
            onClick={() => onSetGoal(suggestedMonthly)}
            disabled={currentGoal === suggestedMonthly}
          >
            <Target className="w-4 h-4 mr-2" />
            {currentGoal === suggestedMonthly
              ? 'Meta establecida'
              : 'Usar como meta personal'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
