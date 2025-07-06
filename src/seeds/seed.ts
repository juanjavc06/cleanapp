import mongoose from 'mongoose';
import { RoleSchema } from '../modules/roles/infrastructure/database/schemas/role.schema';
import { UserSchema } from '../modules/users/infrastructure/database/schemas/user.schema';
import { hashPassword } from '../shared/utils/password-hash';

async function seed() {
  const uri = process.env.MONGO_URI ?? 'mongodb://localhost/leadconnect';
  await mongoose.connect(uri);

  const Role = mongoose.model('Role', RoleSchema);
  const User = mongoose.model('User', UserSchema);

  let x= []
  for (let index = 0; index < 50; index++) {
    x.push(
      { name: 'User ' + index, description: 'Usuario ' + index, editable: true, type: 0 },
    );
  }
  await Role.insertMany(x)

  return;

  await Role.deleteMany({});
  const roles = await Role.insertMany([
    { name: 'Admin', description: 'Administrador', editable: false, type: 1 },
    { name: 'User', description: 'Usuario', editable: true, type: 0 },
  ]);

  const admin = roles.find(r => r.name === 'Admin');
  const userRole = roles.find(r => r.name === 'User');

  await User.deleteMany({});
  await User.insertMany([
    {
      name: 'Admin',
      familyName: 'Root',
      email: 'juan.javc06@gmail.com',
      password: await hashPassword('123456'),
      color: 'red',
      rolId: admin?._id,
    },
    {
      name: 'John',
      familyName: 'Doe',
      email: 'juan.javc06@gmail.com',
      password: await hashPassword('123456'),
      color: 'blue',
      rolId: userRole?._id,
    },
  ]);

  console.log('Database seeded');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});