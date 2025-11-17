import { Controller, Get, Param } from '@nestjs/common'
import { TaskService } from '../../application/services/task.service'

@Controller('tasks')
export class TaskController {
  constructor(private readonly service: TaskService) {}

  @Get('available')
  listAvailable() {
    return this.service.listAvailable()
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.service.getById(id)
  }
}
