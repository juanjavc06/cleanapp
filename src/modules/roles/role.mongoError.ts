import { EmailDuplicadoError } from "./role.errors";

export function handleMongoError(error: any): never {
//   if (error.code === 11000 && error.keyPattern?.email) {
//     throw new EmailDuplicadoError(); // ¡Este throw se propaga!
//   }

  throw error; // Si no es el que nos interesa, lo dejamos pasar
}
