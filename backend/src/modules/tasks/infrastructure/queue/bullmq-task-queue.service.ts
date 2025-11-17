import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common'
import { Queue, Worker, JobsOptions, Job } from 'bullmq'
import IORedis from 'ioredis'
import { TaskRepository } from '../../domain/repositories/task.repository'
import { TasksGateway } from '../../presentation/gateways/tasks.gateway'
import { TaskQueuePort } from '../../application/ports/task-queue.port'

@Injectable()
export class BullmqTaskQueueService implements OnModuleDestroy, TaskQueuePort {
  private readonly logger = new Logger(BullmqTaskQueueService.name)
  private readonly connection: IORedis
  private readonly queue: Queue
  private worker: Worker | null = null

  constructor(
    private readonly tasks: TaskRepository,
    private readonly gateway: TasksGateway,
  ) {
    this.connection = new IORedis({
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: Number(process.env.REDIS_PORT || 6379),
      password: process.env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    })

    this.queue = new Queue('tasks', { connection: this.connection })

    this.worker = new Worker(
      'tasks',
      async (job: Job) => {
        const taskId = job.data?.taskId as string | undefined
        const projectId = job.data?.projectId as string | undefined
        if (taskId) {
          await this.tasks.update(taskId, { status: 'processing' })
          this.gateway.emitTaskStatus({
            taskId,
            projectId,
            status: 'processing',
          })
        }

        if (job.name === 'project.create') {
          await new Promise((resolve) => setTimeout(resolve, 10000))
        }

        if (taskId) {
          await this.tasks.update(taskId, { status: 'completed' })
          this.gateway.emitTaskStatus({
            taskId,
            projectId,
            status: 'completed',
          })
        }
      },
      { connection: this.connection },
    )

    this.worker.on('failed', async (job: Job | undefined, err: Error) => {
      this.logger.error(`Job ${job?.id} failed: ${err?.message}`)
      const taskId = job?.data?.taskId as string | undefined
      const projectId = job?.data?.projectId as string | undefined
      if (taskId) {
        await this.tasks.update(taskId, { status: 'failed', error: err.message })
        this.gateway.emitTaskStatus({
          taskId,
          projectId,
          status: 'failed',
          error: err.message,
        })
      }
    })
  }

  async enqueue(name: string, data: Record<string, any>, opts?: JobsOptions): Promise<void> {
    await this.queue.add(name, data, opts)
  }

  async onModuleDestroy() {
    await this.worker?.close()
    await this.queue.close()
    await this.connection.quit()
  }
}
