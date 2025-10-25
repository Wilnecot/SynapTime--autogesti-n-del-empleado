# 📡 API Endpoints - SynapTime

Base URL: `http://localhost:3000/api`

## 🔐 Autenticación

### POST /auth/login
Iniciar sesión

**Request:**
```json
{
  "email": "superadmin@example.com",
  "password": "ChangeMe123!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "nombre": "Super Administrador",
      "email": "superadmin@example.com",
      "rol": "SuperAdmin"
    },
    "role": "SuperAdmin"
  }
}
```

### GET /auth/me
Obtener usuario actual (requiere autenticación)

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Super Administrador",
    "email": "superadmin@example.com",
    "rol": "SuperAdmin",
    "activo": true
  }
}
```

### POST /auth/change-password
Cambiar contraseña (requiere autenticación)

**Request:**
```json
{
  "currentPassword": "ChangeMe123!",
  "newPassword": "NewPassword456!"
}
```

---

## 📝 Solicitudes

Todas las rutas requieren autenticación (`Authorization: Bearer {token}`)

### POST /solicitudes
Crear nueva solicitud

**Request:**
```json
{
  "tipo": "Vacaciones",
  "fecha_inicio": "2025-12-01",
  "fecha_fin": "2025-12-10",
  "dias_habiles": 8,
  "motivo": "Vacaciones de fin de año",
  "archivo_soporte": null
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "usuario_id": 5,
    "tipo": "Vacaciones",
    "fecha_inicio": "2025-12-01",
    "fecha_fin": "2025-12-10",
    "dias_habiles": 8,
    "estado": "PENDIENTE",
    "created_at": "2025-10-24T17:00:00.000Z"
  }
}
```

### GET /solicitudes/mis-solicitudes
Obtener mis solicitudes

**Query params (opcionales):**
- `estado`: PENDIENTE | APROBADA | RECHAZADA | CANCELADA
- `tipo`: Vacaciones | Permisos Personales | etc.
- `desde`: fecha inicio (YYYY-MM-DD)
- `hasta`: fecha fin (YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "tipo": "Vacaciones",
      "fecha_inicio": "2025-12-01",
      "fecha_fin": "2025-12-10",
      "dias_habiles": 8,
      "estado": "PENDIENTE",
      "aprobador": null
    }
  ]
}
```

### GET /solicitudes/pendientes
Obtener solicitudes pendientes de aprobación (Supervisor, RRHH)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "usuario": {
        "id": 5,
        "nombre": "Juan Pérez",
        "email": "juan.perez@example.com"
      },
      "tipo": "Vacaciones",
      "fecha_inicio": "2025-12-01",
      "fecha_fin": "2025-12-10",
      "dias_habiles": 8,
      "estado": "PENDIENTE"
    }
  ]
}
```

### GET /solicitudes/mi-saldo
Obtener mi saldo de días

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "usuario_id": 5,
      "año": 2025,
      "dias_disponibles": 15,
      "dias_usados": 0,
      "dias_pendientes": 8,
      "politica": {
        "id": 1,
        "tipo": "Vacaciones",
        "dias_anuales": 15,
        "acumulable": true
      }
    }
  ]
}
```

### PUT /solicitudes/:id/aprobar
Aprobar o rechazar solicitud (Supervisor, RRHH)

**Request:**
```json
{
  "estado": "APROBADA",
  "comentario": "Aprobado"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "estado": "APROBADA",
    "aprobador_id": 3,
    "fecha_aprobacion": "2025-10-24T17:30:00.000Z",
    "comentario_aprobador": "Aprobado"
  }
}
```

### PUT /solicitudes/:id/cancelar
Cancelar solicitud propia

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "estado": "CANCELADA"
  }
}
```

---

## 🏢 RRHH

Todas las rutas requieren autenticación

### Políticas

#### GET /rrhh/politicas
Obtener todas las políticas

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "tipo": "Vacaciones",
      "dias_anuales": 15,
      "acumulable": true,
      "requiere_soporte": false,
      "activo": true
    }
  ]
}
```

#### POST /rrhh/politicas
Crear política (solo RRHH, Admin, SuperAdmin)

**Request:**
```json
{
  "tipo": "Vacaciones Especiales",
  "dias_anuales": 5,
  "acumulable": false,
  "requiere_soporte": false
}
```

#### PUT /rrhh/politicas/:id
Actualizar política (solo RRHH, Admin, SuperAdmin)

**Request:**
```json
{
  "tipo": "Vacaciones",
  "dias_anuales": 20,
  "acumulable": true,
  "requiere_soporte": false
}
```

#### DELETE /rrhh/politicas/:id
Eliminar política (solo RRHH, Admin, SuperAdmin)

**Response:**
```json
{
  "success": true,
  "message": "Política eliminada"
}
```

### Feriados

#### GET /rrhh/feriados
Obtener todos los feriados

**Query params (opcionales):**
- `año`: 2025

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "fecha": "2025-01-01",
      "descripcion": "Año Nuevo",
      "recurrente": true,
      "activo": true
    }
  ]
}
```

#### POST /rrhh/feriados
Crear feriado (solo RRHH, Admin, SuperAdmin)

**Request:**
```json
{
  "fecha": "2025-12-25",
  "descripcion": "Navidad",
  "recurrente": true
}
```

#### PUT /rrhh/feriados/:id
Actualizar feriado (solo RRHH, Admin, SuperAdmin)

#### DELETE /rrhh/feriados/:id
Eliminar feriado (solo RRHH, Admin, SuperAdmin)

### KPIs

#### GET /rrhh/kpis
Obtener KPIs (solo RRHH, Admin, SuperAdmin)

**Response:**
```json
{
  "success": true,
  "data": {
    "totalSolicitudes": 45,
    "solicitudesPorEstado": [
      { "estado": "APROBADA", "total": 30 },
      { "estado": "PENDIENTE", "total": 10 },
      { "estado": "RECHAZADA", "total": 5 }
    ],
    "solicitudesPorTipo": [
      { "tipo": "Vacaciones", "total": 25 },
      { "tipo": "Permisos Personales", "total": 15 },
      { "tipo": "Días Médicos", "total": 5 }
    ],
    "diasPromedio": "5.2",
    "totalEmpleados": 50,
    "tasaAprobacion": "66.67",
    "año": 2025
  }
}
```

#### GET /rrhh/export-csv
Exportar solicitudes a CSV (solo RRHH, Admin, SuperAdmin)

**Query params (opcionales):**
- `desde`: fecha inicio (YYYY-MM-DD)
- `hasta`: fecha fin (YYYY-MM-DD)

**Response:**
```csv
ID,Empleado,Email,Tipo,Fecha Inicio,Fecha Fin,Días,Estado,Aprobador,Fecha Aprobación,Comentario
1,"Juan Pérez","juan.perez@example.com","Vacaciones",2025-12-01,2025-12-10,8,APROBADA,"Carlos Rodríguez",2025-10-24,Aprobado
```

---

## 🔒 Roles y Permisos

### Empleado
- ✅ Crear solicitudes
- ✅ Ver mis solicitudes
- ✅ Ver mi saldo
- ✅ Cancelar mis solicitudes pendientes
- ✅ Ver políticas y feriados

### Supervisor
- ✅ Todo lo de Empleado
- ✅ Ver solicitudes pendientes de su equipo
- ✅ Aprobar/Rechazar solicitudes de su equipo

### RRHH
- ✅ Todo lo de Supervisor
- ✅ Aprobar/Rechazar cualquier solicitud
- ✅ CRUD Políticas
- ✅ CRUD Feriados
- ✅ Ver KPIs
- ✅ Exportar CSV

### Admin / SuperAdmin
- ✅ Todos los permisos

---

## 📊 Códigos de Estado

- `200` - OK
- `201` - Creado
- `400` - Bad Request (validación fallida)
- `401` - No autenticado
- `403` - No autorizado (sin permisos)
- `404` - No encontrado
- `500` - Error del servidor

---

## 🧪 Ejemplos con cURL

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"superadmin@example.com","password":"ChangeMe123!"}'
```

### Crear Solicitud
```bash
curl -X POST http://localhost:3000/api/solicitudes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "tipo":"Vacaciones",
    "fecha_inicio":"2025-12-01",
    "fecha_fin":"2025-12-10",
    "dias_habiles":8,
    "motivo":"Vacaciones de fin de año"
  }'
```

### Obtener KPIs
```bash
curl -X GET http://localhost:3000/api/rrhh/kpis \
  -H "Authorization: Bearer YOUR_TOKEN"
```
