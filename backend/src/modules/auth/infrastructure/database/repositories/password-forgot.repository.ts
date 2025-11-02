import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PasswordForgot } from '../../../domain/entities/password-forgot.entity';
import { PasswordForgotRepository } from '../../../domain/repositories/password-forgot.repository';

@Injectable()
export class MongoPasswordForgotRepository implements PasswordForgotRepository {
    constructor(@InjectModel('PasswordForgot') private readonly model: Model<PasswordForgot>) {}

    async create(record: PasswordForgot): Promise<PasswordForgot> {
        const created = new this.model(record);
        return created.save();
    }

    async findValidByHash(hash: string): Promise<PasswordForgot | null> {
        return this.model.findOne({ hash, status: true, invalid: { $gte: new Date() } }).sort({ createdAt: -1 });
    }

    async invalidate(id: string): Promise<void> {
        await this.model.findByIdAndUpdate(id, { status: false });
    }
}
