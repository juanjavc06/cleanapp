import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { OptionalTask, OptionalTaskProps } from '../../../domain/entities/optional-task.entity'
import { OptionalTaskRepository } from '../../../domain/repositories/optional-task.repository'

interface OptionalTaskDocument extends OptionalTaskProps, Document {}

@Injectable()
export class MongoOptionalTaskRepository implements OptionalTaskRepository {
  constructor(
    @InjectModel('OptionalTask') private readonly model: Model<OptionalTaskDocument>,
  ) {}

  async findAllActive(): Promise<OptionalTask[]> {
    const docs = await this.model.find({ active: true }).lean<OptionalTaskProps[]>()
    return docs.map((d) => new OptionalTask(d))
  }

  async upsertByKey(key: string, data: Partial<OptionalTaskProps>): Promise<OptionalTask> {
    const updated = await this.model
      .findOneAndUpdate({ key }, { key, ...data }, { upsert: true, new: true })
      .lean<OptionalTaskProps>()
    return new OptionalTask(updated)
  }
}
