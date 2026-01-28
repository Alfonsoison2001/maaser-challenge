'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/auth-context';
import {
  mockInstitutions,
  mockClosures,
  getActiveInstitutions,
  addInstitution,
  removeInstitution,
  addSingleDonation,
  removeDonation,
  addClosure,
  publishClosure,
  removeClosure,
  getUserByEmail,
  getUserById,
  addUser,
  removeUser,
  getNonAdminUsers,
  getDonationCountByUser,
  getDonationsByMonth,
  getInstitutionById,
} from '@/data/mock-data';
import { INSTITUTION_CATEGORIES, Institution, InstitutionCategory, MonthlyClosure } from '@/types';
import { formatCurrency, formatMonth } from '@/lib/format';
import { DistributionPieChart } from '@/components/charts/distribution-pie-chart';
import {
  Users,
  Building2,
  Calendar,
  Plus,
  Trash2,
  CheckCircle2,
  DollarSign,
  Eye,
  Save,
  Scale,
} from 'lucide-react';

function generateMonthOptions(): { value: string; label: string }[] {
  const options: { value: string; label: string }[] = [];
  const now = new Date();
  for (let i = -12; i <= 11; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    options.push({ value, label: formatMonth(value) });
  }
  return options;
}

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('personas');
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey(k => k + 1);

  // ---- Personas state ----
  const [personName, setPersonName] = useState('');
  const [personEmail, setPersonEmail] = useState('');
  const [personError, setPersonError] = useState<string | null>(null);

  // ---- Donaciones state ----
  const [donationUserId, setDonationUserId] = useState('');
  const [donationMonth, setDonationMonth] = useState(getCurrentMonth());
  const [donationAmount, setDonationAmount] = useState('');
  const [donationError, setDonationError] = useState<string | null>(null);
  const [donationFilterMonth, setDonationFilterMonth] = useState(getCurrentMonth());

  // ---- Instituciones state ----
  const [institutions, setInstitutions] = useState<Institution[]>(mockInstitutions);
  const [newInstitution, setNewInstitution] = useState({
    name: '',
    category: 'otro' as InstitutionCategory,
    description: '',
  });

  // ---- Cierres state ----
  const [closureMonth, setClosureMonth] = useState(getCurrentMonth());
  const [allocations, setAllocations] = useState<{ institutionId: string; percentage: number }[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [closures, setClosures] = useState<MonthlyClosure[]>(mockClosures);

  const monthOptions = generateMonthOptions();

  // Redirect if not admin
  useEffect(() => {
    if (user && !user.isAdmin) {
      router.push('/personal');
    }
  }, [user, router]);

  // Sync allocations when closure month or institutions change
  useEffect(() => {
    const activeInsts = getActiveInstitutions();
    const existingClosure = mockClosures.find(c => c.month === closureMonth);
    if (existingClosure) {
      setAllocations(
        existingClosure.allocations.map(a => ({
          institutionId: a.institutionId,
          percentage: a.percentage,
        }))
      );
    } else {
      setAllocations(
        activeInsts.map(inst => ({ institutionId: inst.id, percentage: 0 }))
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closureMonth, institutions, closures]);

  // Derived data
  const closureMonthDonations = useMemo(() => getDonationsByMonth(closureMonth), [closureMonth, refreshKey]);
  const closureTotalAmount = useMemo(
    () => closureMonthDonations.reduce((s, d) => s + d.amount, 0),
    [closureMonthDonations]
  );
  const closureParticipants = useMemo(
    () => new Set(closureMonthDonations.map(d => d.userId)).size,
    [closureMonthDonations]
  );
  const totalPercentage = useMemo(
    () => allocations.reduce((s, a) => s + a.percentage, 0),
    [allocations]
  );
  const percentageValid = Math.abs(totalPercentage - 100) < 0.01;

  if (!user?.isAdmin) {
    return null;
  }

  // ---- Personas handlers ----
  const handleAddPerson = () => {
    setPersonError(null);
    const name = personName.trim();
    const email = personEmail.trim().toLowerCase();
    if (!name) { setPersonError('El nombre es requerido.'); return; }
    if (!email || !email.includes('@')) { setPersonError('Email inválido.'); return; }
    if (getUserByEmail(email)) { setPersonError('Ya existe un usuario con ese email.'); return; }

    addUser({
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      email,
      name,
      isAdmin: false,
      createdAt: new Date().toISOString().split('T')[0],
      reminderEnabled: true,
    });
    setPersonName('');
    setPersonEmail('');
    refresh();
  };

  const handleDeletePerson = (id: string) => {
    removeUser(id);
    refresh();
  };

  // ---- Donaciones handlers ----
  const handleAddDonation = () => {
    setDonationError(null);
    if (!donationUserId) { setDonationError('Selecciona un participante.'); return; }
    const amount = parseFloat(donationAmount);
    if (!amount || isNaN(amount) || amount <= 0) { setDonationError('Ingresa un monto válido.'); return; }

    addSingleDonation({
      id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId: donationUserId,
      amount,
      month: donationMonth,
      createdAt: new Date().toISOString().split('T')[0],
    });
    setDonationAmount('');
    // Keep userId and month for fast entry
    refresh();
  };

  const handleDeleteDonation = (id: string) => {
    removeDonation(id);
    refresh();
  };

  // ---- Instituciones handlers ----
  const handleAddInstitution = () => {
    if (newInstitution.name && newInstitution.description) {
      const inst: Institution = {
        id: `inst-${Date.now()}`,
        ...newInstitution,
        isActive: true,
      };
      addInstitution(inst);
      setInstitutions([...mockInstitutions]);
      setNewInstitution({ name: '', category: 'otro', description: '' });
    }
  };

  const handleDeleteInstitution = (id: string) => {
    removeInstitution(id);
    setInstitutions([...mockInstitutions]);
  };

  // ---- Cierres handlers ----
  const handleAllocationChange = (institutionId: string, percentage: number) => {
    setAllocations(prev =>
      prev.map(a => a.institutionId === institutionId ? { ...a, percentage } : a)
    );
  };

  const handleDistributeEvenly = () => {
    const count = allocations.length;
    if (count === 0) return;
    const base = Math.floor(100 / count);
    const remainder = 100 - base * count;
    setAllocations(prev =>
      prev.map((a, i) => ({ ...a, percentage: i < remainder ? base + 1 : base }))
    );
  };

  const handleSaveDraft = () => {
    if (!percentageValid || closureTotalAmount === 0) return;

    const closure: MonthlyClosure = {
      id: `closure-${Date.now()}`,
      month: closureMonth,
      totalAmount: closureTotalAmount,
      participantsCount: closureParticipants,
      isPublished: false,
      allocations: allocations.map(a => ({
        institutionId: a.institutionId,
        amount: Math.round(closureTotalAmount * a.percentage / 100),
        percentage: a.percentage,
      })),
    };
    addClosure(closure);
    setClosures([...mockClosures]);
  };

  const handlePublishFromPreview = () => {
    handleSaveDraft();
    publishClosure(closureMonth);
    setClosures([...mockClosures]);
    setPreviewOpen(false);
  };

  const handleDeleteClosure = (month: string) => {
    removeClosure(month);
    setClosures([...mockClosures]);
  };

  // Prepare pie chart data for preview
  const pieChartData = allocations
    .filter(a => a.percentage > 0)
    .map(a => {
      const inst = getInstitutionById(a.institutionId);
      return {
        institution: inst || { id: a.institutionId, name: 'Desconocida', category: 'otro' as InstitutionCategory, description: '', isActive: true },
        amount: Math.round(closureTotalAmount * a.percentage / 100),
        percentage: a.percentage,
      };
    });

  return (
    <AppLayout title="Panel Admin">
      <div className="p-4 lg:p-8 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Panel de Administración
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestiona personas, donaciones, instituciones y cierres
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start">
            <TabsTrigger value="personas" className="gap-2">
              <Users className="w-4 h-4" />
              Personas
            </TabsTrigger>
            <TabsTrigger value="donaciones" className="gap-2">
              <DollarSign className="w-4 h-4" />
              Donaciones
            </TabsTrigger>
            <TabsTrigger value="instituciones" className="gap-2">
              <Building2 className="w-4 h-4" />
              Instituciones
            </TabsTrigger>
            <TabsTrigger value="cierres" className="gap-2">
              <Calendar className="w-4 h-4" />
              Cierres
            </TabsTrigger>
          </TabsList>

          {/* ============ Tab 1: Personas ============ */}
          <TabsContent value="personas" className="space-y-6 mt-6">
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-medium">Agregar participante</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nombre</Label>
                    <Input
                      value={personName}
                      onChange={e => setPersonName(e.target.value)}
                      placeholder="Nombre completo"
                      onKeyDown={e => e.key === 'Enter' && handleAddPerson()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={personEmail}
                      onChange={e => setPersonEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      onKeyDown={e => e.key === 'Enter' && handleAddPerson()}
                    />
                  </div>
                </div>
                {personError && (
                  <p className="text-sm text-destructive">{personError}</p>
                )}
                <Button onClick={handleAddPerson} className="w-full sm:w-auto">
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar
                </Button>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-medium">
                  Participantes ({getNonAdminUsers().length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {getNonAdminUsers().length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No hay participantes registrados.
                  </p>
                ) : (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nombre</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead className="text-center"># Donaciones</TableHead>
                          <TableHead className="w-12"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {getNonAdminUsers().map(u => (
                          <TableRow key={u.id}>
                            <TableCell className="font-medium">{u.name}</TableCell>
                            <TableCell className="text-muted-foreground">{u.email}</TableCell>
                            <TableCell className="text-center tabular-nums">
                              {getDonationCountByUser(u.id)}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDeletePerson(u.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ============ Tab 2: Donaciones ============ */}
          <TabsContent value="donaciones" className="space-y-6 mt-6">
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-medium">Agregar donación</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Participante</Label>
                    <Select value={donationUserId} onValueChange={setDonationUserId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        {getNonAdminUsers().map(u => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Mes</Label>
                    <Select value={donationMonth} onValueChange={setDonationMonth}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {monthOptions.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Monto</Label>
                    <Input
                      type="number"
                      min="0"
                      step="100"
                      value={donationAmount}
                      onChange={e => setDonationAmount(e.target.value)}
                      placeholder="0"
                      onKeyDown={e => e.key === 'Enter' && handleAddDonation()}
                    />
                  </div>
                </div>
                {donationError && (
                  <p className="text-sm text-destructive">{donationError}</p>
                )}
                <Button onClick={handleAddDonation} className="w-full sm:w-auto">
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar
                </Button>
              </CardContent>
            </Card>

            {/* Donation list with month filter */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <CardTitle className="text-base font-medium">
                    Donaciones del mes
                  </CardTitle>
                  <Select value={donationFilterMonth} onValueChange={setDonationFilterMonth}>
                    <SelectTrigger className="w-full sm:w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {monthOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {getDonationsByMonth(donationFilterMonth).length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No hay donaciones para este mes.
                  </p>
                ) : (
                  <>
                    <div className="flex gap-4 mb-4">
                      <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg">
                        <span className="text-sm text-muted-foreground">Total:</span>
                        <span className="text-sm font-bold tabular-nums">
                          {formatCurrency(getDonationsByMonth(donationFilterMonth).reduce((s, d) => s + d.amount, 0))}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg">
                        <span className="text-sm text-muted-foreground">Participantes:</span>
                        <span className="text-sm font-bold tabular-nums">
                          {new Set(getDonationsByMonth(donationFilterMonth).map(d => d.userId)).size}
                        </span>
                      </div>
                    </div>
                    <div className="border rounded-lg overflow-hidden max-h-96 overflow-y-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Participante</TableHead>
                            <TableHead className="text-right">Monto</TableHead>
                            <TableHead className="w-12"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {getDonationsByMonth(donationFilterMonth).map(d => {
                            const donationUser = getUserById(d.userId);
                            return (
                              <TableRow key={d.id}>
                                <TableCell className="font-medium">
                                  {donationUser?.name || 'Desconocido'}
                                </TableCell>
                                <TableCell className="text-right tabular-nums">
                                  {formatCurrency(d.amount)}
                                </TableCell>
                                <TableCell>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive hover:text-destructive"
                                    onClick={() => handleDeleteDonation(d.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ============ Tab 3: Instituciones ============ */}
          <TabsContent value="instituciones" className="space-y-6 mt-6">
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-medium">
                  Agregar institución
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nombre</Label>
                    <Input
                      value={newInstitution.name}
                      onChange={(e) =>
                        setNewInstitution({ ...newInstitution, name: e.target.value })
                      }
                      placeholder="Nombre de la institución"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Categoría</Label>
                    <Select
                      value={newInstitution.category}
                      onValueChange={(v) =>
                        setNewInstitution({
                          ...newInstitution,
                          category: v as InstitutionCategory,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(INSTITUTION_CATEGORIES).map(([key, label]) => (
                          <SelectItem key={key} value={key}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Descripción</Label>
                  <Input
                    value={newInstitution.description}
                    onChange={(e) =>
                      setNewInstitution({ ...newInstitution, description: e.target.value })
                    }
                    placeholder="Breve descripción de la institución"
                  />
                </div>
                <Button onClick={handleAddInstitution} className="w-full sm:w-auto">
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar institución
                </Button>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-medium">
                  Instituciones ({institutions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {institutions.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No hay instituciones registradas. Agrega la primera arriba.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {institutions.map((inst) => (
                      <div
                        key={inst.id}
                        className="flex items-center justify-between p-4 bg-muted/50 rounded-xl"
                      >
                        <div>
                          <p className="font-medium">{inst.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {INSTITUTION_CATEGORIES[inst.category]}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {inst.description.length > 50
                                ? inst.description.slice(0, 50) + '...'
                                : inst.description}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDeleteInstitution(inst.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ============ Tab 4: Cierres ============ */}
          <TabsContent value="cierres" className="space-y-6 mt-6">
            {/* Closure editor */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-medium">Crear / editar cierre</CardTitle>
                <CardDescription>
                  Selecciona un mes y distribuye el porcentaje entre las instituciones.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Month selector */}
                <div className="space-y-2 w-full sm:w-64">
                  <Label>Mes del cierre</Label>
                  <Select value={closureMonth} onValueChange={setClosureMonth}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {monthOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Summary cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-muted/50 rounded-xl text-center">
                    <p className="text-sm text-muted-foreground">Total recaudado</p>
                    <p className="text-xl font-bold tabular-nums mt-1">
                      {formatCurrency(closureTotalAmount)}
                    </p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-xl text-center">
                    <p className="text-sm text-muted-foreground">Participantes</p>
                    <p className="text-xl font-bold tabular-nums mt-1">
                      {closureParticipants}
                    </p>
                  </div>
                </div>

                {closureTotalAmount === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No hay donaciones para este mes. Agrega donaciones primero.
                  </p>
                ) : allocations.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No hay instituciones activas. Agrega instituciones primero.
                  </p>
                ) : (
                  <>
                    {/* Distribution editor */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Distribución</span>
                          <Badge
                            variant={percentageValid ? 'default' : 'destructive'}
                            className={percentageValid
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0'
                              : ''}
                          >
                            {totalPercentage}%
                          </Badge>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleDistributeEvenly}>
                          <Scale className="w-4 h-4 mr-2" />
                          Distribuir equitativamente
                        </Button>
                      </div>

                      {allocations.map(a => {
                        const inst = getInstitutionById(a.institutionId);
                        const calculatedAmount = Math.round(closureTotalAmount * a.percentage / 100);
                        return (
                          <div key={a.institutionId} className="space-y-2 p-4 bg-muted/30 rounded-xl">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">
                                {inst?.name || 'Desconocida'}
                              </span>
                              <span className="text-sm tabular-nums text-muted-foreground">
                                {formatCurrency(calculatedAmount)}
                              </span>
                            </div>
                            <div className="flex items-center gap-4">
                              <Slider
                                value={[a.percentage]}
                                min={0}
                                max={100}
                                step={1}
                                onValueChange={([val]) => handleAllocationChange(a.institutionId, val)}
                                className="flex-1"
                              />
                              <div className="w-20">
                                <Input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={a.percentage}
                                  onChange={e => {
                                    const val = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
                                    handleAllocationChange(a.institutionId, val);
                                  }}
                                  className="text-center tabular-nums h-8 text-sm"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4">
                      <Button
                        variant="outline"
                        onClick={handleSaveDraft}
                        disabled={!percentageValid}
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Guardar borrador
                      </Button>
                      <Button
                        onClick={() => {
                          handleSaveDraft();
                          setPreviewOpen(true);
                        }}
                        disabled={!percentageValid}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Vista previa
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Preview Dialog */}
            <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
              <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Vista previa del cierre — {formatMonth(closureMonth)}</DialogTitle>
                  <DialogDescription>
                    Revisa la distribución antes de publicar.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                  {/* Summary */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-muted/50 rounded-lg text-center">
                      <p className="text-xs text-muted-foreground">Total</p>
                      <p className="text-lg font-bold tabular-nums">{formatCurrency(closureTotalAmount)}</p>
                    </div>
                    <div className="p-3 bg-muted/50 rounded-lg text-center">
                      <p className="text-xs text-muted-foreground">Participantes</p>
                      <p className="text-lg font-bold tabular-nums">{closureParticipants}</p>
                    </div>
                  </div>

                  {/* Pie chart */}
                  {pieChartData.length > 0 && (
                    <DistributionPieChart
                      data={pieChartData}
                      title="Distribución"
                    />
                  )}

                  {/* Detailed table */}
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Institución</TableHead>
                          <TableHead className="text-right">%</TableHead>
                          <TableHead className="text-right">Monto</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pieChartData.map(d => (
                          <TableRow key={d.institution.id}>
                            <TableCell className="font-medium">{d.institution.name}</TableCell>
                            <TableCell className="text-right tabular-nums">{d.percentage}%</TableCell>
                            <TableCell className="text-right tabular-nums">
                              {formatCurrency(d.amount)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Donations list */}
                  <div>
                    <p className="text-sm font-medium mb-2">Donaciones del mes</p>
                    <div className="border rounded-lg overflow-hidden max-h-48 overflow-y-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Participante</TableHead>
                            <TableHead className="text-right">Monto</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {closureMonthDonations.map(d => (
                            <TableRow key={d.id}>
                              <TableCell>{getUserById(d.userId)?.name || 'Desconocido'}</TableCell>
                              <TableCell className="text-right tabular-nums">
                                {formatCurrency(d.amount)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setPreviewOpen(false)}>
                    Cerrar
                  </Button>
                  <Button onClick={handlePublishFromPreview}>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Publicar cierre
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Existing closures list */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-medium">
                  Cierres existentes
                </CardTitle>
              </CardHeader>
              <CardContent>
                {closures.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No hay cierres aún.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {closures.slice().reverse().map((closure) => (
                      <div
                        key={closure.id}
                        className="flex items-center justify-between p-4 bg-muted/50 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${
                            closure.isPublished ? 'bg-primary/10' : 'bg-muted'
                          }`}>
                            <Calendar className={`w-4 h-4 ${
                              closure.isPublished ? 'text-primary' : 'text-muted-foreground'
                            }`} />
                          </div>
                          <div>
                            <p className="font-medium">{formatMonth(closure.month)}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatCurrency(closure.totalAmount)} &bull; {closure.participantsCount} participantes
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {closure.isPublished ? (
                            <Badge className="bg-primary/10 text-primary border-0">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Publicado
                            </Badge>
                          ) : (
                            <>
                              <Badge variant="outline" className="text-muted-foreground">
                                Pendiente
                              </Badge>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-destructive hover:text-destructive"
                                onClick={() => handleDeleteClosure(closure.month)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
