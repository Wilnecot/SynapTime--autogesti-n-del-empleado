# SynapTime 🕒

Sistema de autogestión de ausencias con flujo de aprobación, cálculo automático de días hábiles, alertas de solapamiento, panel RRHH y sincronización de calendario.

## 📋 Características Principales

### ✅ Nivel 1 - Prototipo (COMPLETADO)
- **Flujo UI navegable** para Empleado, Supervisor y RRHH
- **Rutas protegidas por rol** con autenticación JWT
- **Diseño responsive** con Tailwind CSS
- **Sistema de notificaciones** (toasts) con animaciones

### ✅ Nivel 2 - MVP (Frontend Completo)
- **Autenticación JWT** con persistencia en localStorage
- **CRUD de solicitudes** con validación completa
- **Aprobación/Rechazo** con comentarios y modal de revisión
- **Cálculo automático de días hábiles** (excluye fines de semana y feriados)
- **Upload de soportes médicos** (PDF/imágenes, validación de tipo y tamaño)
- **Auto-aprobación** para Maternidad, Paternidad y Luto
- **Gestión de feriados** (CRUD completo)
- **Panel de KPIs** con métricas y export CSV

### ✅ Nivel 3 - Plus (COMPLETADO)
- ✅ **Alertas de solapamiento por área** con código de colores (rojo >50%, amarillo 30-50%)
- ✅ **Calendario compartido del equipo** con vista mensual
- ✅ **Auditoría completa** de todas las acciones
- ✅ **Sistema de paginación** en listados
- ✅ **Gestión de usuarios** completa (CRUD)
- ✅ **Gestión de políticas** y saldos

## 🏗️ Estructura del Proyecto

```
APLICACION/
├── frontend/          # React + Vite + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/ui/    # Componentes reutilizables
│   │   ├── pages/            # Páginas por módulo
│   │   ├── auth/             # Context de autenticación
│   │   ├── api/              # Cliente Axios
│   │   └── utils/            # Utilidades y constantes
│   ├── Dockerfile
│   └── package.json
│
├── backend/           # Node + Express + TypeScript + Sequelize
│   ├── src/
│   │   ├── server/           # App Express, DB, Logger
│   │   └── web/              # Rutas y controladores
│   ├── Dockerfile
│   └── package.json
│
├── infra/             # Docker Compose
│   └── docker-compose.yml
│
├── .env.example       # Variables de entorno
├── PROGRESO.md        # Estado actual del desarrollo
└── README.md          # Este archivo
```

## 🚀 Inicio Rápido

### Opción A: Solo Frontend (Desarrollo)

El frontend ya está corriendo y funcional con datos mock.

**URLs:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Health Check: http://localhost:3000/health

**Credenciales de prueba:**

**SuperAdmin (Acceso Total):**
- Email: `superadmin@example.com`
- Contraseña: `ChangeMe123!`

**RRHH:**
- Email: `rrhh@example.com`
- Contraseña: `RRHH2025!`

**Supervisor:**
- Email: `carlos.rodriguez@example.com`
- Contraseña: `Supervisor123!`

**Empleado:**
- Email: `juan.perez@example.com`
- Contraseña: `Empleado123!`

### Opción B: Stack Completo con Docker

```bash
# 1. Copiar variables de entorno
cp .env.example .env

# 2. Levantar servicios (MySQL + API + Web)
cd infra
docker-compose up --build

# Acceder a:
# - Frontend: http://localhost:5173
# - API: http://localhost:3000
# - MySQL: localhost:3306
```

### Opción C: Desarrollo Local

**Backend:**
```bash
cd backend
npm install

# Configurar base de datos (primera vez)
npm run seed

# Iniciar servidor
npm run dev  # Puerto 3000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev  # Puerto 5173
```

## 📱 Módulos Implementados

### 🧑‍💼 Módulo Empleado
- **Dashboard**: Saldo de días, próximos feriados, solicitudes recientes
- **Nueva Solicitud** (✅ COMPLETADO): 
  - Formulario con validación completa
  - Calendario interactivo con alertas de solapamiento
  - Cálculo automático de días hábiles en tiempo real
  - Validación de saldo disponible
  - Upload de soporte médico (PDF/JPG/PNG, máx 5MB)
  - Auto-aprobación para Maternidad, Paternidad y Luto
  - Documento obligatorio para Incapacidad y Cita Médica
  - Accesibilidad WCAG AA completa
- **Mis Solicitudes** (✅ COMPLETADO): 
  - Tabla paginada con filtros por tipo y estado
  - Cancelación de solicitudes pendientes
  - Descarga de documentos adjuntos
  - Estados visuales con badges de colores

### 👨‍💼 Módulo Supervisor
- **Bandeja de Aprobaciones** (✅ COMPLETADO):
  - Tabla de solicitudes pendientes del equipo
  - Modal de revisión con detalles completos
  - Aprobar/Rechazar con comentario
  - Estadísticas en tiempo real
- **Calendario del Equipo** (✅ COMPLETADO):
  - Vista mensual con todas las ausencias
  - Código de colores por tipo de ausencia (8 tipos)
  - Alertas de ocupación (rojo >50%, amarillo 30-50%)
  - Filtros por tipo, estado y empleado
  - Modal de detalle al hacer clic
  - Exportación a CSV

### 👔 Módulo RRHH
- **Gestión de Feriados** (✅ COMPLETADO): CRUD completo con estadísticas
- **Gestión de Políticas** (✅ COMPLETADO): Configuración de tipos de ausencia y días asignados
- **Panel de KPIs** (✅ COMPLETADO): 
  - Métricas principales (tasa de aprobación, días totales, etc.)
  - Distribución por estado, tipo y área
  - Top empleados
  - Export a CSV

### 🔧 Módulo Admin
- **Gestión de Usuarios** (✅ COMPLETADO):
  - CRUD completo de usuarios
  - Asignación de roles y departamentos
  - Suspensión/activación de cuentas
  - Cambio de contraseñas

## 🎨 Componentes UI

Sistema completo de componentes reutilizables:

- **Button**: Variantes (primary, secondary, danger, ghost), tamaños, loading state
- **Input**: Con label, error, helper text
- **Select**: Dropdown con opciones
- **Card**: Contenedor con título, subtitle y acciones
- **Badge**: Etiquetas de color por variante
- **Modal**: Diálogo con tamaños configurables y escape key
- **Table**: Tabla genérica con columnas personalizables
- **Toast**: Notificaciones con animaciones (success, error, warning, info)

## 🔧 Tecnologías

### Frontend
- **React 18** con TypeScript
- **Vite** para build ultrarrápido
- **Tailwind CSS** para estilos
- **React Router** para navegación
- **React Query** para estado del servidor
- **Axios** para peticiones HTTP

### Backend (✅ COMPLETADO)
- **Node.js + Express** con TypeScript
- **Sequelize ORM** para MySQL (6 modelos implementados)
- **JWT** para autenticación con refresh tokens
- **Joi** para validación de datos
- **Multer** para upload de archivos
- **Bcrypt** para cifrado de contraseñas
- **Helmet, CORS, Rate Limit** para seguridad
- **15+ endpoints REST** funcionales

## 📊 Reglas de Negocio Implementadas

✅ **Cálculo de días hábiles**: Excluye sábados, domingos y feriados configurados
✅ **Validación de soporte médico**: Requerido para Incapacidad y Cita médica (PDF/JPG/PNG, máx 5MB)
✅ **Auto-aprobación**: Maternidad, Paternidad y Luto se aprueban automáticamente
✅ **Validación de fechas**: Fecha fin debe ser posterior a fecha inicio
✅ **Comentario obligatorio**: Requerido al rechazar una solicitud

## 🎯 Mejoras Futuras (Opcional)

1. **Testing**: Jest (unitarios), Supertest (integración), Cypress (E2E)
2. **Calendario ICS**: Generar feed para suscripción externa
3. **Integración Google Calendar**: Sincronización bidireccional
4. **Notificaciones Push**: Alertas en tiempo real
5. **PWA**: Instalación como app nativa
6. **React Query**: Caching y optimistic updates
7. **Calidad**: ESLint, Prettier, Husky, commits convencionales

## 📝 Variables de Entorno

Ver `.env.example` para la configuración completa. Variables principales:

```env
# Backend
PORT=3000
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=synaptime
DB_USER=root
DB_PASSWORD=root

# CORS
CORS_ORIGIN=http://localhost:5173

# SuperAdmin Bootstrap
ADMIN_EMAIL=superadmin@example.com
ADMIN_PASSWORD=ChangeMe123!
```

## 👥 Roles del Sistema

- **Empleado**: Crear solicitudes, ver saldo, consultar historial
- **Supervisor**: Aprobar/rechazar solicitudes del equipo, ver calendario
- **RRHH**: Gestionar políticas, feriados, ver KPIs y reportes
- **Admin**: Gestión de usuarios y configuración
- **SuperAdmin**: Control total del sistema

## 📄 Licencia

Proyecto desarrollado para HACKATON 2025-2

---

**Estado:** ✅ **APLICACIÓN COMPLETA Y FUNCIONAL**

**Componentes Implementados:**
- ✅ NewRequest - Formulario completo de solicitudes
- ✅ MyRequests - Gestión de solicitudes del usuario
- ✅ TeamCalendar - Calendario compartido del equipo
- ✅ Inbox - Bandeja de aprobaciones
- ✅ Gestión de Usuarios, Políticas y Feriados
- ✅ Sistema de autenticación y autorización
- ✅ 15+ endpoints REST funcionales
- ✅ Base de datos con seeds completos

**Última actualización:** 24 de octubre de 2025 - 20:15 UTC-5
