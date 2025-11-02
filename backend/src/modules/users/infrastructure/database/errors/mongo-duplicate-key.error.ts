// infrastructure/database/errors/mongo-duplicate-key.error.ts
import { InfrastructureError } from 'src/shared/errors/infrastructure-error';

export class MongoDuplicateKeyError extends InfrastructureError {
  constructor(field: string) {
    super(`Duplicate key on field: ${field}`);
    this.name = 'MongoDuplicateKeyError';
  }
}
