// import bcrypt from 'bcryptjs';

import * as bcrypt from 'bcrypt';
const rounds = parseInt(process.env.PASSWORD_SALT_ROUNDS ?? '10', 10);
const pepper = process.env.PASSWORD_PEPPER ?? '';

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(rounds);
  return bcrypt.hash(password + pepper, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password + pepper, hash);
}
