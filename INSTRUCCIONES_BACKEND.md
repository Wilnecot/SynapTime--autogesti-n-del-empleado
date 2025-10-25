# 🚀 Instrucciones para Ejecutar el Backend

## Requisitos Previos

- ✅ Node.js 18+ instalado
- ✅ MySQL 8+ instalado y corriendo
- ✅ Git instalado

## Paso 1: Instalar Dependencias

Abre una terminal en la carpeta `backend` y ejecuta:

```bash
cd backend
npm install
```

Esto instalará todas las dependencias necesarias:
- Express, Sequelize, MySQL2
- JWT, Bcrypt
- TypeScript y tipos
- Winston (logging), Joi (validación)
- Helmet, CORS, Rate Limiting

## Paso 2: Configurar Base de Datos MySQL

### Opción A: Crear base de datos manualmente

1. Abre MySQL Workbench o tu cliente MySQL preferido
2. Ejecuta:

```sql
CREATE DATABASE synaptime CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Opción B: Usar línea de comandos

```bash
mysql -u root -p
CREATE DATABASE synaptime CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

## Paso 3: Configurar Variables de Entorno

El archivo `.env` ya está creado con valores por defecto. **Verifica y ajusta si es necesario:**

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=synaptime
DB_USER=root
DB_PASSWORD=          # ⚠️ Agrega tu contraseña de MySQL aquí

# JWT
JWT_SECRET=synaptime-secret-key-2025-hackaton
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:5173
```

**IMPORTANTE:** Si tu MySQL tiene contraseña, agrégala en `DB_PASSWORD`.

## Paso 4: Ejecutar el Seeder

Esto creará las tablas y poblará la base de datos con datos iniciales:

```bash
npm run seed
```

Deberías ver:

```
🌱 Iniciando seed de la base de datos...
✅ Tablas creadas
📋 Creando políticas...
✅ 7 políticas creadas
🎉 Creando feriados...
✅ 14 feriados creados
👥 Creando usuarios...
✅ 9 usuarios creados
💰 Creando saldos...
✅ 63 saldos creados

🎉 Seed completado exitosamente!

📝 Credenciales de acceso:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SuperAdmin:
  Email: superadmin@example.com
  Password: ChangeMe123!

RRHH:
  Email: rrhh@example.com
  Password: RRHH2025!

Supervisor:
  Email: carlos.rodriguez@example.com
  Password: Supervisor123!

Empleado:
  Email: juan.perez@example.com
  Password: Empleado123!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Paso 5: Iniciar el Servidor de Desarrollo

```bash
npm run dev
```

El servidor debería iniciar en `http://localhost:3000`

## Verificar que Funciona

### Opción 1: Navegador

Abre `http://localhost:3000` en tu navegador. Deberías ver un mensaje de bienvenida.

### Opción 2: cURL o Postman

```bash
curl http://localhost:3000
```

## Datos Creados por el Seeder

### Políticas (7)
- Vacaciones (15 días)
- Permisos Personales (5 días)
- Días Médicos (10 días)
- Maternidad (126 días)
- Paternidad (8 días)
- Luto (5 días)
- Cita médica (3 días)

### Feriados (14)
- Año Nuevo, Reyes Magos, Día de la Memoria, etc.
- Todos los feriados nacionales de 2025

### Usuarios (9)
- 1 SuperAdmin
- 1 RRHH
- 2 Supervisores
- 5 Empleados

### Saldos
- Cada usuario tiene saldo para cada política
- Total: 63 registros de saldo

## Solución de Problemas

### Error: "Access denied for user 'root'@'localhost'"

**Problema:** Contraseña de MySQL incorrecta.

**Solución:** Verifica la contraseña en el archivo `.env`:

```env
DB_PASSWORD=tu_contraseña_mysql
```

### Error: "Unknown database 'synaptime'"

**Problema:** La base de datos no existe.

**Solución:** Crea la base de datos manualmente (ver Paso 2).

### Error: "Port 3000 is already in use"

**Problema:** El puerto 3000 está ocupado.

**Solución:** Cambia el puerto en `.env`:

```env
PORT=3001
```

### Error: "Cannot find module 'sequelize'"

**Problema:** Dependencias no instaladas.

**Solución:** Ejecuta `npm install` en la carpeta `backend`.

## Próximos Pasos

Una vez que el backend esté corriendo:

1. ✅ Crear endpoints REST (Auth, Solicitudes, RRHH)
2. ✅ Implementar middleware JWT
3. ✅ Conectar frontend con backend
4. ✅ Probar flujo completo

## Scripts Disponibles

```bash
npm run dev      # Inicia servidor de desarrollo con hot-reload
npm run build    # Compila TypeScript a JavaScript
npm start        # Inicia servidor en producción
npm run seed     # Ejecuta el seeder
npm test         # Ejecuta tests (cuando estén implementados)
```

## Estructura de Archivos Creados

```
backend/
├── src/
│   ├── config/
│   │   └── database.ts          # Configuración de Sequelize
│   ├── models/
│   │   ├── Usuario.ts           # Modelo de usuarios
│   │   ├── Politica.ts          # Modelo de políticas
│   │   ├── Feriado.ts           # Modelo de feriados
│   │   ├── Solicitud.ts         # Modelo de solicitudes
│   │   ├── Saldo.ts             # Modelo de saldos
│   │   ├── Auditoria.ts         # Modelo de auditoría
│   │   └── index.ts             # Exporta modelos y relaciones
│   ├── seed/
│   │   └── index.ts             # Seeder con datos iniciales
│   └── index.ts                 # Punto de entrada
├── .env                         # Variables de entorno
├── .env.example                 # Ejemplo de variables
├── package.json                 # Dependencias
└── tsconfig.json                # Configuración TypeScript
```
