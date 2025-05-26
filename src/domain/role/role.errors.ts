export class RoleNotFoundError extends Error {
    constructor() {
      super('No se encontró el rol.');
      this.name = 'RoleNotFoundError';
    }
  }