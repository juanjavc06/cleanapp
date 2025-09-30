import { Injectable } from "@nestjs/common";
import { ProjectRepository } from "../../domain/repositories/project.repository";
import { Project } from "../../domain/entities/project.entity";
import { TDocumentDefinitions } from "pdfmake/interfaces";
import { createPdf } from "src/shared/resources/pdfmake";

@Injectable()
export class ProjectExportService {
  constructor(private readonly repository: ProjectRepository) {}

  private async loadData(): Promise<Project[]> {
    return this.repository.findAll();
  }

  async exportPDF(): Promise<Buffer> {
    const data = await this.loadData();
    const tableBody = [
      ["Name", "Description", "Active"],
      ...data.map((p) => [
        p.name,
        p.description ?? "",
        p.active ? "Yes" : "No",
      ]),
    ];

    const doc: TDocumentDefinitions = {
      defaultStyle: { font: "DejaVu" },
      content: [
        { text: "Projects", style: "header" },
        { table: { body: tableBody } },
      ],
    };

    return createPdf(doc);
  }
}