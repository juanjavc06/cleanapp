import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Session } from '../../../domain/entities/session.entity';
import { SessionRepository } from '../../../domain/repositories/session.repository';

@Injectable()
export class MongoSessionRepository implements SessionRepository {
    constructor(@InjectModel('Session') private readonly sessionModel: Model<Session>) {}

    async create(session: Session): Promise<Session> {
        const created = new this.sessionModel(session);
        return created.save();
    }

    async findById(id: string): Promise<Session | null> {
        return this.sessionModel.findById(id);
    }

    async invalidate(id: string): Promise<void> {
        await this.sessionModel.findByIdAndUpdate(id, { status: false, refreshToken: null, refreshExpiresAt: null });
    }
}
