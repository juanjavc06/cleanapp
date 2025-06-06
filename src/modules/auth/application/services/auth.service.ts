import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { UserRepository } from 'src/modules/users/domain/repositories/user.repository';
import { SessionRepository } from '../../domain/repositories/session.repository';
import { PasswordForgotRepository } from '../../domain/repositories/password-forgot.repository';
import { SessionAttemptRepository } from '../../domain/repositories/session-attempt.repository';
import { LoginDto } from '../dto/login.dto';
import { RecoveryPasswordDto } from '../dto/recovery-password.dto';
import { UpdatePasswordTokenDto } from '../dto/update-password-token.dto';
import { Session } from '../../domain/entities/session.entity';
import { PasswordForgot } from '../../domain/entities/password-forgot.entity';
import { SessionAttempt } from '../../domain/entities/session-attempt.entity';
import * as crypto from 'crypto';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly sessionRepository: SessionRepository,
        private readonly passwordForgotRepository: PasswordForgotRepository,
        private readonly sessionAttemptRepository: SessionAttemptRepository,
    ) { }

    async login(dto: LoginDto, ip: string) {
        const user = await this.userRepository.findByEmail(dto.email);

        const attempts = await this.sessionAttemptRepository.findRecentFailed(user?._id ?? null, ip, new Date(Date.now() - 86400000));
        const last = attempts[0];
        if (attempts.length >= 5) {
            const diff = last ? Date.now() - new Date(last.createdAt!).getTime() : 0;
            if (attempts.length >= 20) {
                if (diff < 86400000) {
                    throw new UnauthorizedException('Demasiados intentos, intente en 1 día');
                } else if (user) {
                    await this.userRepository.update(String(user._id), { active: false });
                    throw new UnauthorizedException('Cuenta bloqueada por intentos fallidos');
                }
            } else if (attempts.length >= 10) {
                if (diff < 3600000) {
                    throw new UnauthorizedException('Demasiados intentos, intente en 1 hora');
                }
            } else if (diff < 60000) {
                throw new UnauthorizedException('Demasiados intentos, intente en 1 minuto');
            }
        }

        if (!user || user.password !== dto.password || user.active === false) {
            const attempt = new SessionAttempt(
                undefined,
                user ? String(user._id) : null,
                dto.email,
                ip,
                false,
                undefined,
                new Date(),
            );
            await this.sessionAttemptRepository.create(attempt);
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1h
        const session = await this.sessionRepository.create(new Session(undefined, String(user._id), expiresAt, dto.keepSession ?? false, true, ip));

        const successAttempt = new SessionAttempt(
            undefined,
            String(user._id),
            user.email,
            ip,
            true,
            String(session._id),
            new Date(),
        );
        await this.sessionAttemptRepository.create(successAttempt);

        const tokenPayload = { _id: user._id, sessionId: session._id };
        // const token = Buffer.from(JSON.stringify(tokenPayload)).toString('base64');
        console.log("process.env.SECRET", process.env.SECRET)
        const token = jwt.sign(
            { _id: user._id, sessionId: session._id },
            process.env.SECRET as string,
            { expiresIn: '1h' } // o el tiempo que quieras
        );
        return { token, user };
    }

    async logout(sessionId: string) {
        await this.sessionRepository.invalidate(sessionId);
    }

    async recovery(dto: RecoveryPasswordDto) {
        const user = await this.userRepository.findByEmail(dto.email);
        if (!user) throw new NotFoundException('Usuario no encontrado');

        const chain = crypto.randomBytes(32).toString('hex');
        const hash = crypto.createHash('sha256').update(chain).digest('hex');
        const record = await this.passwordForgotRepository.create(new PasswordForgot(undefined, String(user._id), hash, chain, new Date(Date.now() + 86400000), true));

        // envio de correo vacio
        try {
            const nodemailer = require('nodemailer');
            const transporter = nodemailer.createTransport({ sendmail: true });
            await transporter.sendMail({ to: user.email, subject: 'Recovery', text: '' });
        } catch (e) {
            // ignore errors in this context
        }

        return { token: hash };
    }

    async updatePassword(dto: UpdatePasswordTokenDto) {
        const user = await this.userRepository.findByEmail(dto.email);
        if (!user) throw new NotFoundException('Usuario no encontrado');

        const record = await this.passwordForgotRepository.findValidByHash(dto.token);
        if (!record) throw new UnauthorizedException('Token inválido');

        user.password = dto.password;
        await this.userRepository.update(String(user._id), { password: dto.password });
        await this.passwordForgotRepository.invalidate(String(record._id));
        return true;
    }
}
