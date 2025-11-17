import { Injectable, Logger } from '@nestjs/common'
import { ProjectRepository } from '../../domain/repositories/project.repository'
import { ProjectCategoryRepository } from 'src/modules/project-categories/domain/repositories/category.repository'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'

interface ApplyBlueprintInput {
  projectId: string
  categoryId?: string
}

@Injectable()
export class ScaffoldingService {
  private readonly logger = new Logger(ScaffoldingService.name)

  constructor(
    private readonly projects: ProjectRepository,
    private readonly categories: ProjectCategoryRepository,
    @InjectModel('FieldDefinition') private readonly defModel: Model<any>,
    @InjectModel('Field') private readonly fieldModel: Model<any>,
    @InjectModel('View') private readonly viewModel: Model<any>,
  ) {}

  async applyBlueprint({ projectId, categoryId }: ApplyBlueprintInput): Promise<void> {
    try {
      const project = await this.projects.findById(projectId)
      if (!project) return
      if ((project as any).initialized) return
      if (!categoryId) return

      const category = await this.categories.findById(categoryId)
      if (!category || category.active === false) return

      const templateProjectId = (category as any).templateProjectId as string | undefined
      if (!templateProjectId) {
        await this.projects.update(projectId, { initialized: true } as any)
        return
      }

      // Clone FieldDefinitions
      const defs = await this.defModel.find({ project_id: templateProjectId }).lean()
      if (defs.length > 0) {
        const payload = defs.map((d: any) => ({
          project_id: projectId,
          key: d.key,
          name: d.name,
          type: d.type,
          validator: d.validator ?? [],
          options: d.options ?? [],
        }))
        if (payload.length) await this.defModel.insertMany(payload)
      }

      // Clone Fields
      const fields = await this.fieldModel.find({ project_id: templateProjectId }).lean()
      if (fields.length > 0) {
        const payload = fields.map((f: any) => ({
          project_id: projectId,
          field_key: f.field_key,
          name: f.name,
          order: f.order,
          visible: f.visible ?? true,
          required: f.required ?? false,
          readonly: f.readonly ?? false,
          defaultValue: f.defaultValue,
          indexed: f.indexed ?? false,
          unique_per_project: f.unique_per_project ?? false,
        }))
        if (payload.length) await this.fieldModel.insertMany(payload)
      }

      // Create default View by copying the first default or first view
      const templateViews = await this.viewModel.find({ project_id: templateProjectId }).sort({ is_default: -1 }).lean()
      if (templateViews.length > 0) {
        const base = templateViews[0]
        await this.viewModel.create({
          project_id: projectId,
          filters: base.filters ?? '{}',
          sorts: base.sorts ?? {},
          columns: base.columns ?? [],
          is_default: true,
        })
      }

      await this.projects.update(projectId, { initialized: true } as any)
    } catch (e) {
      this.logger.error(`Scaffolding failed for project ${projectId}: ${e?.message || e}`)
    }
  }
}
