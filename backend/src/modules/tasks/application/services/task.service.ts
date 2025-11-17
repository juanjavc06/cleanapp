import { Injectable } from '@nestjs/common'
import { TaskRepository } from '../../domain/repositories/task.repository'
import { OptionalTaskRepository } from '../../domain/repositories/optional-task.repository'
import { Task } from '../../domain/entities/task.entity'
import { TaskQueuePort } from '../ports/task-queue.port'

@Injectable()
export class TaskService {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly optionalTasks: OptionalTaskRepository,
    private readonly queue: TaskQueuePort,
  ) {}

  async listAvailable() {
    return this.optionalTasks.findAllActive()
  }

  async getById(id: string) {
    return this.tasks.findById(id)
  }

  async enqueue(key: string, payload: Record<string, any>) {
    const available = await this.optionalTasks.findAllActive()
    const def = available.find((t) => t.props.key === key)
    if (!def) {
      throw new Error(`Task key ${key} not available`)
    }

    const task = await this.tasks.create(
      Task.create({
        key,
        name: def.props.name,
        payload,
      } as any),
    )

    await this.queue.enqueue(key, { taskId: task.id, ...payload }, { jobId: task.id })

    await this.tasks.update(task.id as string, { status: 'queued' })

    return task
  }
}
