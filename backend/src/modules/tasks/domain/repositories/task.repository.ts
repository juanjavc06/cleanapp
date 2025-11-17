import { Task } from '../entities/task.entity'

export abstract class TaskRepository {
  abstract create(task: Task): Promise<Task>
  abstract findById(id: string): Promise<Task | null>
  abstract update(id: string, patch: Partial<Task['props']>): Promise<Task | null>
}
