// import { MongoDuplicateKeyError } from '../errors/mongo-duplicate-key.error';
// import { MongoServerError } from 'mongodb';



// domain/errors/user-already-exists.error.ts
export class UserAlreadyExistsError extends Error {
    constructor() {
        super('El usuario ya existe');
        this.name = 'UserAlreadyExistsError';
    }
}