import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { OptionalTaskSchema } from '../../modules/tasks/infrastructure/database/schemas/optional-task.schema'

interface OptionalTaskDoc {
  key: string
  name: string
  description?: string
  active: boolean
}

@Injectable()
export class TaskTemplatesSeeder {
  constructor(
    @InjectModel('OptionalTask')
    private readonly optionalTaskModel: Model<OptionalTaskDoc>,
  ) {}

  async run() {
    await this.optionalTaskModel.updateOne(
      { key: 'project.create' },
      {
        key: 'project.create',
        name: 'Crear proyecto',
        description: 'Tarea de ejemplo que simula la creación de un proyecto',
        active: true,
      },
      { upsert: true },
    )
  }
}
