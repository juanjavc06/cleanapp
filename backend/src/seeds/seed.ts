import mongoose from 'mongoose';
import { RoleSchema } from '../modules/roles/infrastructure/database/schemas/role.schema';
import { UserSchema } from '../modules/users/infrastructure/database/schemas/user.schema';
import { hashPassword } from '../shared/utils/password-hash';

// Seeder de roles y usuarios base
// - Crea los roles "Admin" y "User".
// - Crea dos usuarios ejemplo (Admin Root y John Doe) con password 123456.
// - Úsalo en entornos de desarrollo para tener credenciales iniciales.
async function seed() {
  const uri = process.env.MONGO_URI ?? 'mongodb://localhost/leadconnect';
  await mongoose.connect(uri);

  const Role = mongoose.model('Role', RoleSchema);
  const User = mongoose.model('User', UserSchema);

  // Elimina todos los roles existentes
  await Role.deleteMany({});
  // Inserta los roles base
  const roles = await Role.insertMany([
    { name: 'Admin', description: 'Administrador', editable: false, type: 1 },
    { name: 'User', description: 'Usuario', editable: true, type: 0 },
  ]);

  const admin = roles.find(r => r.name === 'Admin');
  const userRole = roles.find(r => r.name === 'User');

  // Elimina todos los usuarios existentes
  await User.deleteMany({});
  // Inserta los usuarios ejemplo
  await User.insertMany([
    {
      name: 'Admin',
      familyName: 'Root',
      email: 'alberto.virrey@throwcode.dev',
      password: await hashPassword('123456'),
      color: 'red',
      rol_id: admin?._id,
    },
    {
      name: 'John',
      familyName: 'Doe',
      email: 'juan.javc06@gmail.com',
      password: await hashPassword('123456'),
      color: 'blue',
      rol_id: userRole?._id,
    },
  ]);

  console.log('Database seeded');
  await mongoose.disconnect();
}

// EJECUCIÓN DEL SEEDER
// - Descomenta el bloque siguiente para ejecutar este seeder directamente con `ts-node` o `node`.
// - Vuelve a comentarlo cuando ya no lo necesites para evitar resembrar datos cada vez.
// seed().catch(err => {
//   console.error(err);
//   process.exit(1);
// });