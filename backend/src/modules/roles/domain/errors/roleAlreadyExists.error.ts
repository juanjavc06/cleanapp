export class RoleAlreadyExistsError extends Error {
    constructor() {
        super('El rol ya existe');
        this.name = 'RoleAlreadyExistsError';
    }
}

