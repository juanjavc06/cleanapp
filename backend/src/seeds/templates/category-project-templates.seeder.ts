import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FieldTypeEnum } from '../../modules/field-definitions/domain/enums/field-type.enum';

interface CategorySeedDef {
  name: string;
  slug: string;
  description?: string;
  viewType: 'marketing' | 'ecommerce' | 'portfolio' | 'landing' | 'blog' | 'saas' | 'custom';
}

@Injectable()
export class ProjectCategoryTemplatesSeeder {
  private readonly logger = new Logger(ProjectCategoryTemplatesSeeder.name);

  constructor(
    @InjectModel('ProjectCategory') private readonly categoryModel: Model<any>,
    @InjectModel('Project') private readonly projectModel: Model<any>,
    @InjectModel('FieldDefinition') private readonly defModel: Model<any>,
    @InjectModel('Field') private readonly fieldModel: Model<any>,
    @InjectModel('View') private readonly viewModel: Model<any>,
  ) {}

  async run() {
    const categories: CategorySeedDef[] = [
      { name: 'Marketing', slug: 'marketing', description: 'Proyectos de marketing', viewType: 'marketing' },
      { name: 'Ventas', slug: 'ventas', description: 'Proyectos orientados a ventas', viewType: 'saas' },
      { name: 'Soporte', slug: 'soporte', description: 'Proyectos de soporte y atención', viewType: 'custom' },
      { name: 'Producto', slug: 'producto', description: 'Proyectos de gestión de producto', viewType: 'portfolio' },
      { name: 'Éxito del Cliente', slug: 'exito-cliente', description: 'Proyectos de customer success', viewType: 'custom' },
    ];

    for (const c of categories) {
      let category = await this.categoryModel.findOne({ slug: c.slug });
      if (!category) {
        category = await this.categoryModel.create({ ...c, active: true });
        this.logger.log(`Created category ${c.name}`);
      }

      // Create linked template project if missing
      if (!category.templateProjectId) {
        const templateProject = await this.projectModel.create({
          name: `Template - ${c.name}`,
          description: `Plantilla base para ${c.name}`,
          active: false,
          categoryId: String(category._id),
          isTemplate: true,
          initialized: false,
        });

        const pid = String(templateProject._id);

        const baseTemplates: Array<{ key: string; name: string; type: FieldTypeEnum }> = this.getFieldTemplatesByCategory(c.slug);

        const defs = baseTemplates.map((t) => ({ project_id: pid, key: t.key, name: t.name, type: t.type }));
        await this.defModel.insertMany(defs);

        const fields = baseTemplates.map((t, idx) => ({
          project_id: pid,
          field_key: t.key,
          name: t.name,
          order: String(idx + 1),
          visible: true,
          required: false,
          readonly: false,
        }));
        await this.fieldModel.insertMany(fields);

        const columns = baseTemplates.slice(0, 5).map((t) => ({ key: t.key, label: t.name }));
        await this.viewModel.create({
          project_id: pid,
          filters: '{}',
          sorts: {},
          columns,
          is_default: true,
        });

        await this.projectModel.updateOne({ _id: pid }, { $set: { initialized: true } });
        await this.categoryModel.updateOne({ _id: category._id }, { $set: { templateProjectId: pid } });

        this.logger.log(`Created template project and view for category ${c.name}`);
      }
    }
  }

  private getFieldTemplatesByCategory(slug: string): Array<{ key: string; name: string; type: FieldTypeEnum }> {
    const common: Array<{ key: string; name: string; type: FieldTypeEnum }> = [
      { key: 'name', name: 'Nombre', type: FieldTypeEnum.text },
      { key: 'email', name: 'Correo', type: FieldTypeEnum.email },
      { key: 'phone', name: 'Teléfono', type: FieldTypeEnum.phone },
      { key: 'status', name: 'Estatus', type: FieldTypeEnum.select },
      { key: 'owner', name: 'Propietario', type: FieldTypeEnum.user },
    ];

    if (slug === 'marketing') {
      return [
        ...common,
        { key: 'campaign', name: 'Campaña', type: FieldTypeEnum.text },
        { key: 'utm_source', name: 'UTM Source', type: FieldTypeEnum.text },
        { key: 'utm_medium', name: 'UTM Medium', type: FieldTypeEnum.text },
        { key: 'utm_campaign', name: 'UTM Campaign', type: FieldTypeEnum.text },
        { key: 'budget', name: 'Presupuesto', type: FieldTypeEnum.currency },
      ];
    }

    if (slug === 'ventas') {
      return [
        ...common,
        { key: 'company', name: 'Empresa', type: FieldTypeEnum.company },
        { key: 'deal_value', name: 'Valor del Trato', type: FieldTypeEnum.currency },
        { key: 'close_date', name: 'Fecha de Cierre', type: FieldTypeEnum.date },
        { key: 'stage', name: 'Etapa', type: FieldTypeEnum.select },
      ];
    }

    if (slug === 'soporte') {
      return [
        ...common,
        { key: 'ticket_id', name: 'ID Ticket', type: FieldTypeEnum.text },
        { key: 'priority', name: 'Prioridad', type: FieldTypeEnum.select },
        { key: 'category', name: 'Categoría', type: FieldTypeEnum.select },
        { key: 'last_activity', name: 'Última Actividad', type: FieldTypeEnum.datetime },
      ];
    }

    if (slug === 'producto') {
      return [
        ...common,
        { key: 'feature', name: 'Funcionalidad', type: FieldTypeEnum.text },
        { key: 'impact', name: 'Impacto', type: FieldTypeEnum.select },
        { key: 'effort', name: 'Esfuerzo', type: FieldTypeEnum.number },
        { key: 'release', name: 'Release', type: FieldTypeEnum.text },
      ];
    }

    if (slug === 'exito-cliente') {
      return [
        ...common,
        { key: 'health_score', name: 'Health Score', type: FieldTypeEnum.number },
        { key: 'last_contacted', name: 'Último Contacto', type: FieldTypeEnum.datetime },
        { key: 'renewal_date', name: 'Fecha de Renovación', type: FieldTypeEnum.date },
        { key: 'plan', name: 'Plan', type: FieldTypeEnum.select },
      ];
    }

    return common;
  }
}
