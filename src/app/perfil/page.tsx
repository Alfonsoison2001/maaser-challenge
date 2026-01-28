'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/context/auth-context';
import {
  User,
  Mail,
  Bell,
  BellOff,
  LogOut,
  Shield,
  CheckCircle2,
} from 'lucide-react';

export default function PerfilPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [reminderEnabled, setReminderEnabled] = useState(user?.reminderEnabled ?? true);
  const [saved, setSaved] = useState(false);

  const initials = user?.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  const handleToggleReminder = () => {
    setReminderEnabled(!reminderEnabled);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (!user) return null;

  return (
    <AppLayout title="Configuración">
      <div className="p-4 lg:p-8 space-y-6 max-w-2xl mx-auto">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Configuración
          </h1>
          <p className="text-muted-foreground mt-1">
            Administra tu cuenta y preferencias
          </p>
        </div>

        {/* Profile Card */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              Perfil
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Avatar and Name */}
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary/10 text-primary text-xl font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-lg">{user.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  {user.isAdmin && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                      <Shield className="w-3 h-3" />
                      Admin
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground">
                    Miembro desde {new Date(user.createdAt).toLocaleDateString('es-MX', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Email */}
            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </Label>
              <p className="font-medium">{user.email}</p>
            </div>
          </CardContent>
        </Card>

        {/* Notifications Card */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" />
              Notificaciones
            </CardTitle>
            <CardDescription>
              Configura cómo quieres recibir recordatorios
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {reminderEnabled ? (
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Bell className="w-5 h-5 text-primary" />
                  </div>
                ) : (
                  <div className="p-2 rounded-lg bg-muted">
                    <BellOff className="w-5 h-5 text-muted-foreground" />
                  </div>
                )}
                <div>
                  <p className="font-medium">Recordatorio mensual</p>
                  <p className="text-sm text-muted-foreground">
                    Recibe un aviso cuando sea momento de donar
                  </p>
                </div>
              </div>
              <Button
                variant={reminderEnabled ? 'default' : 'outline'}
                size="sm"
                onClick={handleToggleReminder}
                className="min-w-[100px]"
              >
                {reminderEnabled ? 'Activado' : 'Desactivado'}
              </Button>
            </div>
            {saved && (
              <div className="mt-4 flex items-center gap-2 text-primary text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Preferencia guardada
              </div>
            )}
          </CardContent>
        </Card>

        {/* Logout */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <Button
              variant="outline"
              className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Cerrar sesión
            </Button>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground py-4">
          <p>Maaser Challenge v1.0.0</p>
          <p className="mt-1">Juventud Monte Sinaí</p>
        </div>
      </div>
    </AppLayout>
  );
}
