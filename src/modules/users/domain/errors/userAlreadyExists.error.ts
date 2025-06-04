// import { MongoDuplicateKeyError } from '../errors/mongo-duplicate-key.error';
// import { MongoServerError } from 'mongodb';



// domain/errors/user-already-exists.error.ts
export class UserAlreadyExistsError extends Error {
    constructor() {
        super('El usuario ya existe');
        this.name = 'UserAlreadyExistsError';
    }
}



// async create(user: User): Promise<User> {
//   try {
//     const created = await this.userModel.create(user);
//     return new User(created._id.toString(), created.name, created.email);
//   } catch (error) {
//     if (
//       error instanceof MongoServerError &&
//       error.code === 11000
//     ) {
//       throw new MongoDuplicateKeyError('email');
//     }
//     throw error;
//   }
// }
