import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { TaskRepository } from '../../../domain/repositories/task.repository'
import { Task, TaskProps } from '../../../domain/entities/task.entity'

interface TaskDocument extends TaskProps, Document {}

@Injectable()
export class MongoTaskRepository implements TaskRepository {
  constructor(@InjectModel('Task') private readonly model: Model<TaskDocument>) {}

  async create(task: Task): Promise<Task> {
    const created = await this.model.create(task.props)
    return new Task(created.toObject())
  }

  async findById(id: string): Promise<Task | null> {
    const found = await this.model.findById(id).lean<TaskProps | null>()
    return found ? new Task(found) : null
  }

  async update(id: string, patch: Partial<TaskProps>): Promise<Task | null> {
    const updated = await this.model
      .findByIdAndUpdate(id, patch, { new: true })
      .lean<TaskProps | null>()
    return updated ? new Task(updated) : null
  }
}
