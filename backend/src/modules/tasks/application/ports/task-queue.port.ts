export abstract class TaskQueuePort {
  abstract enqueue(
    name: string,
    data: Record<string, any>,
    opts?: Record<string, any>,
  ): Promise<void>
}
