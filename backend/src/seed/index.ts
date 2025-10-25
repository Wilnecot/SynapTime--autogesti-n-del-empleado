import { sequelize, Usuario, Politica, Feriado, Saldo } from '../models';

async function seed() {
  try {
    console.log('🌱 Iniciando seed de la base de datos...');

    // Sincronizar base de datos (crear tablas)
    await sequelize.sync({ force: true });
    console.log('✅ Tablas creadas');

    // 1. Crear Políticas
    console.log('📋 Creando políticas...');
    const politicas = await Politica.bulkCreate([
      { tipo: 'Vacaciones', dias_anuales: 15, acumulable: true, requiere_soporte: false },
      { tipo: 'Permisos Personales', dias_anuales: 5, acumulable: false, requiere_soporte: false },
      { tipo: 'Días Médicos', dias_anuales: 10, acumulable: true, requiere_soporte: true },
      { tipo: 'Maternidad', dias_anuales: 126, acumulable: false, requiere_soporte: true },
      { tipo: 'Paternidad', dias_anuales: 8, acumulable: false, requiere_soporte: true },
      { tipo: 'Luto', dias_anuales: 5, acumulable: false, requiere_soporte: false },
      { tipo: 'Cita médica', dias_anuales: 3, acumulable: false, requiere_soporte: false }
    ]);
    console.log(`✅ ${politicas.length} políticas creadas`);

    // 2. Crear Feriados
    console.log('🎉 Creando feriados...');
    const feriados = await Feriado.bulkCreate([
      { fecha: new Date('2025-01-01'), descripcion: 'Año Nuevo', recurrente: true },
      { fecha: new Date('2025-01-06'), descripcion: 'Reyes Magos', recurrente: true },
      { fecha: new Date('2025-03-24'), descripcion: 'Día de la Memoria', recurrente: true },
      { fecha: new Date('2025-04-02'), descripcion: 'Día del Veterano', recurrente: true },
      { fecha: new Date('2025-04-18'), descripcion: 'Viernes Santo', recurrente: false },
      { fecha: new Date('2025-05-01'), descripcion: 'Día del Trabajador', recurrente: true },
      { fecha: new Date('2025-05-25'), descripcion: 'Revolución de Mayo', recurrente: true },
      { fecha: new Date('2025-06-20'), descripcion: 'Día de la Bandera', recurrente: true },
      { fecha: new Date('2025-07-09'), descripcion: 'Día de la Independencia', recurrente: true },
      { fecha: new Date('2025-08-17'), descripcion: 'Paso a la Inmortalidad del Gral. San Martín', recurrente: true },
      { fecha: new Date('2025-10-12'), descripcion: 'Día del Respeto a la Diversidad Cultural', recurrente: true },
      { fecha: new Date('2025-11-20'), descripcion: 'Día de la Soberanía Nacional', recurrente: true },
      { fecha: new Date('2025-12-08'), descripcion: 'Inmaculada Concepción', recurrente: true },
      { fecha: new Date('2025-12-25'), descripcion: 'Navidad', recurrente: true }
    ]);
    console.log(`✅ ${feriados.length} feriados creados`);

    // 3. Crear Usuarios
    console.log('👥 Creando usuarios...');
    
    // SuperAdmin
    const superadmin = await Usuario.create({
      nombre: 'Super Administrador',
      email: 'superadmin@example.com',
      password: 'ChangeMe123!',
      rol: 'SuperAdmin'
    });

    // RRHH
    const rrhh = await Usuario.create({
      nombre: 'María González - RRHH',
      email: 'rrhh@example.com',
      password: 'RRHH2025!',
      rol: 'RRHH'
    });

    // Supervisores
    const supervisor1 = await Usuario.create({
      nombre: 'Carlos Rodríguez',
      email: 'carlos.rodriguez@example.com',
      password: 'Supervisor123!',
      rol: 'Supervisor'
    });

    const supervisor2 = await Usuario.create({
      nombre: 'Ana Martínez',
      email: 'ana.martinez@example.com',
      password: 'Supervisor123!',
      rol: 'Supervisor'
    });

    // Empleados
    const empleados = await Usuario.bulkCreate([
      {
        nombre: 'Juan Pérez',
        email: 'juan.perez@example.com',
        password: 'Empleado123!',
        rol: 'Empleado',
        supervisor_id: supervisor1.id
      },
      {
        nombre: 'Laura Sánchez',
        email: 'laura.sanchez@example.com',
        password: 'Empleado123!',
        rol: 'Empleado',
        supervisor_id: supervisor1.id
      },
      {
        nombre: 'Pedro Gómez',
        email: 'pedro.gomez@example.com',
        password: 'Empleado123!',
        rol: 'Empleado',
        supervisor_id: supervisor2.id
      },
      {
        nombre: 'Sofía López',
        email: 'sofia.lopez@example.com',
        password: 'Empleado123!',
        rol: 'Empleado',
        supervisor_id: supervisor2.id
      },
      {
        nombre: 'Diego Fernández',
        email: 'diego.fernandez@example.com',
        password: 'Empleado123!',
        rol: 'Empleado',
        supervisor_id: supervisor1.id
      }
    ], { individualHooks: true });
    console.log(`✅ ${empleados.length + 4} usuarios creados`);

    // 4. Crear Saldos para todos los empleados
    console.log('💰 Creando saldos...');
    const todosUsuarios = [superadmin, rrhh, supervisor1, supervisor2, ...empleados];
    const año = new Date().getFullYear();
    
    const saldos = [];
    for (const usuario of todosUsuarios) {
      for (const politica of politicas) {
        saldos.push({
          usuario_id: usuario.id,
          politica_id: politica.id,
          año: año,
          dias_disponibles: politica.dias_anuales,
          dias_usados: 0,
          dias_pendientes: 0
        });
      }
    }
    
    await Saldo.bulkCreate(saldos);
    console.log(`✅ ${saldos.length} saldos creados`);

    console.log('\n🎉 Seed completado exitosamente!\n');
    console.log('📝 Credenciales de acceso:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('SuperAdmin:');
    console.log('  Email: superadmin@example.com');
    console.log('  Password: ChangeMe123!');
    console.log('');
    console.log('RRHH:');
    console.log('  Email: rrhh@example.com');
    console.log('  Password: RRHH2025!');
    console.log('');
    console.log('Supervisor:');
    console.log('  Email: carlos.rodriguez@example.com');
    console.log('  Password: Supervisor123!');
    console.log('');
    console.log('Empleado:');
    console.log('  Email: juan.perez@example.com');
    console.log('  Password: Empleado123!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error en el seed:', error);
    process.exit(1);
  }
}

seed();
