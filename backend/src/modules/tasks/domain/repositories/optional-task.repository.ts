import { OptionalTask } from '../entities/optional-task.entity'

export abstract class OptionalTaskRepository {
  abstract findAllActive(): Promise<OptionalTask[]>
  abstract upsertByKey(key: string, data: Partial<OptionalTask['props']>): Promise<OptionalTask>
}
