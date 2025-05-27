// import { AppError } from '../../shared/appError';

import {AppError} from '../../../shared/appError';
  
export class RoleDuplicadoError extends AppError {
  constructor() {
    super('Ya existe un rol con ese nombre.', 409);
  }
}

export class RoleNotFoundError extends AppError {
  constructor() {
    super('El rol especificado no existe.', 404);
  }
}
