import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { TaskSchema } from './infrastructure/database/schemas/task.schema'
import { OptionalTaskSchema } from './infrastructure/database/schemas/optional-task.schema'
import { TaskController } from './presentation/controllers/task.controller'
import { TaskService } from './application/services/task.service'
import { TaskRepository } from './domain/repositories/task.repository'
import { OptionalTaskRepository } from './domain/repositories/optional-task.repository'
import { MongoTaskRepository } from './infrastructure/database/repositories/task.repository'
import { MongoOptionalTaskRepository } from './infrastructure/database/repositories/optional-task.repository'
import { TasksGateway } from './presentation/gateways/tasks.gateway'
import { TaskQueuePort } from './application/ports/task-queue.port'
import { BullmqTaskQueueService } from './infrastructure/queue/bullmq-task-queue.service'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Task', schema: TaskSchema },
      { name: 'OptionalTask', schema: OptionalTaskSchema },
    ]),
  ],
  controllers: [TaskController],
  providers: [
    TaskService,
    TasksGateway,
    {
      provide: TaskQueuePort,
      useClass: BullmqTaskQueueService,
    },
    {
      provide: TaskRepository,
      useClass: MongoTaskRepository,
    },
    {
      provide: OptionalTaskRepository,
      useClass: MongoOptionalTaskRepository,
    },
  ],
  exports: [TaskService],
})
export class TasksModule {}
