# Maaser Challenge

Aplicación web MVP para el programa de donaciones mensuales de Juventud Monte Sinaí (JMS).

## Características

- **Perfil Personal**: KPIs de donaciones, racha mensual, calculadora de maaser
- **Perfil Comunitario**: Dashboard agregado con tendencias y distribución
- **Historial**: Registro completo de participación mensual
- **Mi Impacto**: Visualización de cómo se distribuyó tu dinero
- **Instituciones**: Catálogo de organizaciones apoyadas
- **Cierres Mensuales**: Historial de distribuciones
- **Panel Admin**: Subir Excel, gestionar instituciones y cierres

## Stack Tecnológico

- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Recharts
- Zod

## Instalación

```bash
# Clonar el repositorio
cd maaser-challenge

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

## Credenciales de Prueba

### Usuario Demo
- **Email**: `demo@jms.org`
- **Contraseña**: cualquier contraseña de 6+ caracteres

### Usuario Admin
- **Email**: `admin@jms.org`
- **Contraseña**: cualquier contraseña de 6+ caracteres

### Otros usuarios de prueba
- `sara@jms.org`
- `miguel@jms.org`
- `rachel@jms.org`

## Estructura del Proyecto

```
src/
├── app/                    # Páginas (App Router)
│   ├── admin/             # Panel de administración
│   ├── cierres/           # Cierres mensuales
│   ├── comunidad/         # Perfil comunitario
│   ├── historial/         # Historial de donaciones
│   ├── instituciones/     # Catálogo de instituciones
│   ├── login/             # Inicio de sesión
│   ├── mi-impacto/        # Impacto personal
│   ├── perfil/            # Configuración de usuario
│   ├── personal/          # Perfil personal (dashboard)
│   └── register/          # Registro
├── components/
│   ├── charts/            # Gráficas (Recharts)
│   ├── layout/            # Layout, sidebar, navegación
│   └── ui/                # Componentes shadcn/ui
├── context/               # Context providers (Auth)
├── data/                  # Mock data
├── lib/                   # Utilidades
└── types/                 # TypeScript types
```

## Páginas Principales

| Ruta | Descripción |
|------|-------------|
| `/` | Redirect según autenticación |
| `/login` | Inicio de sesión |
| `/register` | Registro de nuevo usuario |
| `/personal` | Dashboard personal con KPIs y calculadora |
| `/comunidad` | Dashboard comunitario agregado |
| `/historial` | Tabla de historial de donaciones |
| `/mi-impacto` | Distribución del dinero por institución |
| `/instituciones` | Catálogo de instituciones |
| `/cierres` | Lista de cierres mensuales |
| `/cierres/[month]` | Detalle de un cierre específico |
| `/perfil` | Configuración de cuenta |
| `/admin` | Panel de administración (solo admins) |

## Funcionalidades Mock

La aplicación usa datos mock realistas que simulan:
- 4 usuarios con historiales de donación
- 12 meses de datos (2024)
- 6 instituciones beneficiarias
- Cálculos reales de streaks, totales y distribuciones

## Calculadora de Maaser

La calculadora incluye:
- Tipo de ingreso (bruto/neto)
- Gastos deducibles opcionales
- Slider de porcentaje (1-20%)
- Presets: 10% (Maaser) y 20% (Jómish)
- Proyección mensual y anual
- Opción de establecer como meta personal

## Diseño Responsive

- **Mobile**: Bottom navigation, header compacto
- **Desktop**: Sidebar lateral, layout expandido

## Próximos Pasos

Esta es la Fase 1 (localhost con mock data). Los siguientes pasos serían:

1. **Supabase**: Auth + Base de datos + RLS
2. **Deploy**: Vercel
3. **Funcionalidades adicionales**: Notificaciones, exportar datos, etc.

---

Desarrollado para Juventud Monte Sinaí
