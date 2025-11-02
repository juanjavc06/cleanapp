import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { SessionRepository } from '../../domain/repositories/session.repository';
import { UserRepository } from '../../../users/domain/repositories/user.repository';

@Injectable()
export class ValidateSessionMiddleware implements NestMiddleware {
  constructor(
    private readonly sessionRepository: SessionRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async use(req: Request, _res: Response, next: NextFunction) {
    let token = req.header('Authorization') as string | undefined;

    // console.log("TOKEN", token)
    if (!token) {
      token = (req.query.Authorization as string) || (req.query.authorization as string);
    }

    if (!token) {
      throw new UnauthorizedException('Token requerido');
    }

    const raw = token.split(' ')[1] ?? token;

    let payload: any;
    try {
      payload = jwt.verify(raw, process.env.SECRET as string);
    } catch (e) {
      throw new UnauthorizedException('Token inválido');
    }

    const { _id, sessionId } = payload as { _id: string; sessionId: string };
    const session = await this.sessionRepository.findById(sessionId);
    if (!session || !session.status || session.expiresAt < new Date()) {
      throw new UnauthorizedException('La sesión ha caducado');
    }

    const user = await this.userRepository.findById(_id);
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    (req as any).user = user;
    next();
  }
}
