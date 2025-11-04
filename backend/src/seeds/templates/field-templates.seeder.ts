import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FieldTypeEnum } from '../../modules/field-definitions/domain/enums/field-type.enum';

@Injectable()
export class FieldTemplatesSeeder {
  private readonly logger = new Logger(FieldTemplatesSeeder.name);

  constructor(
    @InjectModel('FieldDefinition') private readonly defModel: Model<any>,
    @InjectModel('Field') private readonly fieldModel: Model<any>,
    @InjectModel('Project') private readonly projectModel: Model<any>,
    @InjectModel('Account') private readonly accountModel: Model<any>,
    @InjectModel('View') private readonly viewModel: Model<any>,
    @InjectModel('User') private readonly userModel: Model<any>,
  ) {}

  async run(projectId?: string) {
    const projectCount = await this.projectModel.countDocuments();

    // Ensure there are at least two projects
    if (projectCount === 0) {
      await this.projectModel.insertMany([
        { name: 'Throwcode', description: 'Proyecto base Throwcode', active: true },
        { name: 'LeadConnect', description: 'Proyecto de demostración', active: true },
      ]);
      this.logger.log('Created default projects: Throwcode, LeadConnect');
    }

    const projects = projectId
      ? [await this.projectModel.findById(projectId)].filter(Boolean)
      : await this.projectModel.find();

    const templates: Array<{ key: string; name: string; type: FieldTypeEnum }> = [
      { key: 'first_name', name: 'Nombre', type: FieldTypeEnum.text },
      { key: 'last_name', name: 'Apellido', type: FieldTypeEnum.text },
      { key: 'full_name', name: 'Nombre Completo', type: FieldTypeEnum.text },
      { key: 'email', name: 'Correo Electrónico', type: FieldTypeEnum.email },
      { key: 'email_alt', name: 'Correo Alternativo', type: FieldTypeEnum.email },
      { key: 'phone', name: 'Teléfono', type: FieldTypeEnum.phone },
      { key: 'phone_alt', name: 'Teléfono Alternativo', type: FieldTypeEnum.phone },
      { key: 'mobile', name: 'Móvil', type: FieldTypeEnum.phone },
      { key: 'website', name: 'Sitio Web', type: FieldTypeEnum.url },
      { key: 'linkedin', name: 'LinkedIn', type: FieldTypeEnum.url },
      { key: 'twitter', name: 'Twitter', type: FieldTypeEnum.url },
      { key: 'facebook', name: 'Facebook', type: FieldTypeEnum.url },
      { key: 'instagram', name: 'Instagram', type: FieldTypeEnum.url },
      { key: 'tiktok', name: 'TikTok', type: FieldTypeEnum.url },
      { key: 'youtube', name: 'YouTube', type: FieldTypeEnum.url },
      { key: 'github', name: 'GitHub', type: FieldTypeEnum.url },
      { key: 'company', name: 'Empresa', type: FieldTypeEnum.company },
      { key: 'position', name: 'Puesto', type: FieldTypeEnum.text },
      { key: 'department', name: 'Departamento', type: FieldTypeEnum.text },
      { key: 'industry', name: 'Industria', type: FieldTypeEnum.text },
      { key: 'country', name: 'País', type: FieldTypeEnum.text },
      { key: 'state', name: 'Estado', type: FieldTypeEnum.text },
      { key: 'city', name: 'Ciudad', type: FieldTypeEnum.text },
      { key: 'address', name: 'Dirección', type: FieldTypeEnum.longtext },
      { key: 'zip', name: 'Código Postal', type: FieldTypeEnum.text },
      { key: 'notes', name: 'Notas', type: FieldTypeEnum.longtext },
      { key: 'source', name: 'Origen', type: FieldTypeEnum.text },
      { key: 'status', name: 'Estatus', type: FieldTypeEnum.select },
      { key: 'tags', name: 'Etiquetas', type: FieldTypeEnum.multiselect },
      { key: 'revenue', name: 'Ingresos', type: FieldTypeEnum.currency },
      { key: 'budget', name: 'Presupuesto', type: FieldTypeEnum.currency },
      { key: 'employees', name: 'Empleados', type: FieldTypeEnum.number },
      { key: 'founded', name: 'Fundación', type: FieldTypeEnum.date },
      { key: 'last_contacted', name: 'Último Contacto', type: FieldTypeEnum.datetime },
      { key: 'next_action', name: 'Próxima Acción', type: FieldTypeEnum.longtext },
      { key: 'owner', name: 'Propietario', type: FieldTypeEnum.user },
      { key: 'company_size', name: 'Tamaño de la Empresa', type: FieldTypeEnum.number },
      { key: 'annual_growth', name: 'Crecimiento Anual', type: FieldTypeEnum.number },
      { key: 'credit_score', name: 'Puntaje de Crédito', type: FieldTypeEnum.number },
      { key: 'campaign', name: 'Campaña', type: FieldTypeEnum.text },
      { key: 'utm_source', name: 'UTM Source', type: FieldTypeEnum.text },
      { key: 'utm_medium', name: 'UTM Medium', type: FieldTypeEnum.text },
      { key: 'utm_campaign', name: 'UTM Campaign', type: FieldTypeEnum.text },
      { key: 'preferred_lang', name: 'Idioma Preferido', type: FieldTypeEnum.text },
      { key: 'timezone', name: 'Zona Horaria', type: FieldTypeEnum.text },
      { key: 'sla', name: 'SLA', type: FieldTypeEnum.text },
      { key: 'priority', name: 'Prioridad', type: FieldTypeEnum.select },
      { key: 'lifetime_value', name: 'Valor de Vida', type: FieldTypeEnum.currency },
      { key: 'open_deals', name: 'Negocios Abiertos', type: FieldTypeEnum.number },
      { key: 'closed_deals', name: 'Negocios Cerrados', type: FieldTypeEnum.number },
      { key: 'last_activity', name: 'Última Actividad', type: FieldTypeEnum.datetime },
      { key: 'opt_in', name: 'Opt-In', type: FieldTypeEnum.boolean },
      { key: 'do_not_disturb', name: 'No Molestar', type: FieldTypeEnum.boolean },
      { key: 'referral', name: 'Referencia', type: FieldTypeEnum.text },
      { key: 'segment', name: 'Segmento', type: FieldTypeEnum.text },
      { key: 'lifecycle_stage', name: 'Etapa de Ciclo', type: FieldTypeEnum.select },
      { key: 'manager', name: 'Gerente', type: FieldTypeEnum.user },
    ];

    // Seed per project
    for (const proj of projects) {
      const pid = String(proj._id);

      const [defCountForProject, fieldCountForProject] = await Promise.all([
        this.defModel.countDocuments({ project_id: pid }),
        this.fieldModel.countDocuments({ project_id: pid }),
      ]);

      if (defCountForProject === 0) {
        await this.defModel.insertMany(
          templates.map((t) => ({ project_id: pid, key: t.key, name: t.name, type: t.type }))
        );
      }

      if (fieldCountForProject === 0) {
        await this.fieldModel.insertMany(
          templates.map((t, idx) => ({
            project_id: pid,
            field_key: t.key,
            name: t.name,
            order: String(idx + 1),
            visible: true,
            required: false,
            readonly: false,
          }))
        );
      }

      // Create a default View with first 5 fields if none exist
      const viewExists = await this.viewModel.exists({ project_id: pid });
      if (!viewExists) {
        const firstFive = templates.slice(0, 5).map((t) => ({ key: t.key, label: t.name }));
        await this.viewModel.create({
          project_id: pid,
          filters: '{}',
          sorts: {},
          columns: firstFive,
        });
        this.logger.log(`Created default view with ${firstFive.length} columns for project ${pid}`);
      }
    }

    // Create 5 sample Accounts if none exist (attach to first project)
    const accountCount = await this.accountModel.countDocuments();
    if (accountCount === 0 && projects.length > 0) {
      const pid = String(projects[0]._id);
      // ensure at least one user exists
      let user = await this.userModel.findOne();
      if (!user) {
        user = await this.userModel.create({
          name: 'Demo User',
          email: `demo.user@seed.local`,
          password: 'secret',
          active: true,
        });
      }
      const sample = Array.from({ length: 5 }).map((_, i) => ({
        uuid: `acct-${Date.now()}-${i + 1}`,
        name: `Cuenta Demo ${i + 1}`,
        description: 'Cuenta generada por seeder',
        project_id: pid,
        user_id: String(user._id),
        snapshot: [
          { field_key: 'email', value: `demo${i + 1}@example.com` },
          { field_key: 'phone', value: '+52 664 000 0000' },
        ],
      }));
      await this.accountModel.insertMany(sample);
      this.logger.log('Created 5 sample accounts');
    }
  }
}
