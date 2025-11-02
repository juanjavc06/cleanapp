import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SessionAttempt } from '../../../domain/entities/session-attempt.entity';
import { SessionAttemptRepository } from '../../../domain/repositories/session-attempt.repository';
import { SessionAttemptDocument } from '../schemas/session-attempt.schema';

@Injectable()
export class MongoSessionAttemptRepository implements SessionAttemptRepository {
    constructor(@InjectModel('SessionAttempt') private readonly model: Model<SessionAttemptDocument>) {}

    async create(attempt: SessionAttempt): Promise<SessionAttempt> {
        const doc = new this.model(attempt);
        return doc.save();
    }

    async findRecentFailed(userId: string | null, ip: string, since: Date): Promise<SessionAttempt[]> {
        const or: any[] = [{ ip }];
        if (userId) {
            or.push({ userId });
        }
        return this.model
            .find({ success: false, $or: or, createdAt: { $gte: since } })
            .sort({ createdAt: -1 })
            .exec();
    }
}
