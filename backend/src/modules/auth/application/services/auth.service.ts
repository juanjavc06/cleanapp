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
import { parseDuration } from '../../../../shared/utils/parse-duration';
import { comparePassword, hashPassword } from '../../../../shared/utils/password-hash';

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

        await this.validateAttempts(user?._id ?? null, dto.email, ip);

        const passwordMatch = user ? await comparePassword(dto.password, user.password) : false;
        if (!user || !passwordMatch || user.active === false) {
            await this.recordAttempt(user ? String(user._id) : null, dto.email, ip, false);
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const accessExpiresIn = process.env.SECRET_TIME_VALID ?? '1h';
        const expiresAt = new Date(Date.now() + parseDuration(accessExpiresIn));

        const refreshData = dto.keepSession ? this.getRefreshToken() : undefined;

        const session = await this.createSession(
            String(user._id),
            expiresAt,
            dto.keepSession ?? false,
            ip,
            refreshData?.token,
            refreshData?.expiresAt,
        );

        await this.recordAttempt(String(user._id), user.email, ip, true, String(session._id));

        const token = this.token({ _id: user._id, sessionId: session._id }, accessExpiresIn);
        return { token, user, refreshToken: refreshData?.token };
    }

    private async validateAttempts(userId: string | null, email: string, ip: string) {
        const attempts = await this.sessionAttemptRepository.findRecentFailed(userId, ip, new Date(Date.now() - 86400000));
        const last = attempts[0];
        if (attempts.length >= 5) {
            const diff = last ? Date.now() - new Date(last.createdAt!).getTime() : 0;
            if (attempts.length >= 20) {
                if (diff < 86400000) {
                    throw new UnauthorizedException('Demasiados intentos, intente en 1 día');
                } else if (userId) {
                    await this.userRepository.update(String(userId), { active: false });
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
    }

    private async recordAttempt(userId: string | null, email: string, ip: string, success: boolean, sessionId?: string) {
        const attempt = new SessionAttempt(
            undefined,
            userId,
            email,
            ip,
            success,
            sessionId,
            new Date(),
        );
        await this.sessionAttemptRepository.create(attempt);
    }
    private getRefreshToken() {
        const refreshExpiresIn: string = process.env.SECRET_REFRESH_TIME_VALID ?? '90d';
        const secret: string | undefined = process.env.SECRET_REFRESH || process.env.SECRET;

        if (!secret) {
            throw new Error('No JWT secret provided');
        }

        const expiresAt = new Date(Date.now() + parseDuration(refreshExpiresIn));

        const payload = { token: crypto.randomBytes(32).toString('hex') };
        const options: jwt.SignOptions = { expiresIn: parseDuration(refreshExpiresIn) };

        const token = jwt.sign(payload, secret, options);

        return { token, expiresAt };
    }

    private async createSession(userId: string, expiresAt: Date, keep: boolean, ip: string, refreshToken?: string, refreshExpiresAt?: Date) {
        return this.sessionRepository.create(
            new Session(undefined, userId, expiresAt, keep, true, ip, refreshToken, refreshExpiresAt),
        );
    }


    private token(payload: any, expiresIn: string) {
        const options: jwt.SignOptions = { expiresIn: parseDuration(expiresIn) }; // <-- esto aclara todo
        const secret = process.env.SECRET;

        if (!secret) {
            throw new Error('JWT secret not defined in environment');
        }

        return jwt.sign(payload, secret, options);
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

        const hashed = await hashPassword(dto.password);
        user.password = hashed;
        await this.userRepository.update(String(user._id), { password: hashed });
        await this.passwordForgotRepository.invalidate(String(record._id));
        return true;
    }
}
