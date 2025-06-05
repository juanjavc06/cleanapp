import { PasswordForgot } from '../entities/password-forgot.entity';

export abstract class PasswordForgotRepository {
    abstract create(record: PasswordForgot): Promise<PasswordForgot>;
    abstract findValidByHash(hash: string): Promise<PasswordForgot | null>;
    abstract invalidate(id: string): Promise<void>;
}
