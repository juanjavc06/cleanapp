import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthController } from './presentation/controllers/auth.controller';
import { AuthService } from './application/services/auth.service';
import { SessionSchema } from './infrastructure/database/schemas/session.schema';
import { PasswordForgotSchema } from './infrastructure/database/schemas/password-forgot.schema';
import { MongoSessionRepository } from './infrastructure/database/repositories/session.repository';
import { MongoPasswordForgotRepository } from './infrastructure/database/repositories/password-forgot.repository';
import { MongoSessionAttemptRepository } from './infrastructure/database/repositories/session-attempt.repository';
import { SessionRepository } from './domain/repositories/session.repository';
import { PasswordForgotRepository } from './domain/repositories/password-forgot.repository';
import { SessionAttemptRepository } from './domain/repositories/session-attempt.repository';
import { UserModule } from '../users/user.module';
import { ValidateSessionMiddleware } from './application/middlewares/validate-session.middleware';
import { SessionAttemptSchema } from './infrastructure/database/schemas/session-attempt.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: 'Session', schema: SessionSchema },
            { name: 'PasswordForgot', schema: PasswordForgotSchema },
            { name: 'SessionAttempt', schema: SessionAttemptSchema },
        ]),
        forwardRef(() => UserModule),
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        { provide: SessionRepository, useClass: MongoSessionRepository },
        { provide: PasswordForgotRepository, useClass: MongoPasswordForgotRepository },
        { provide: SessionAttemptRepository, useClass: MongoSessionAttemptRepository },
        ValidateSessionMiddleware,
    ],
    exports: [SessionRepository, ValidateSessionMiddleware],
})
export class AuthModule {}
