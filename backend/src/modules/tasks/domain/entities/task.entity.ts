export type TaskStatus = 'pending' | 'queued' | 'processing' | 'completed' | 'failed'

export interface TaskProps {
  _id?: string
  key: string
  name: string
  status: TaskStatus
  payload?: Record<string, any>
  result?: Record<string, any> | null
  error?: string | null
  createdAt?: Date
  updatedAt?: Date
}

export class Task {
  constructor(public readonly props: TaskProps) {}

  static create(input: Omit<TaskProps, 'status'>): Task {
    return new Task({
      ...input,
      status: 'pending',
      result: null,
      error: null,
    })
  }

  get id(): string | undefined {
    return this.props._id
  }
}
