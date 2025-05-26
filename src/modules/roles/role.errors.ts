// modules/users/user.errors.ts
import { AppError } from '../../shared/appError';

export class EmailDuplicadoError extends AppError {
  constructor() {
    super('El email ya está registrado.', 409);
  }
}

export class UsuarioNoEncontradoError extends AppError {
  constructor() {
    super('Usuario no encontrado.', 404);
  }
}
