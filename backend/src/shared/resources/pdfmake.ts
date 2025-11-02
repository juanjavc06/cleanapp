import { TDocumentDefinitions } from 'pdfmake/interfaces';
import { Readable } from 'stream';
import PDFDocument = require('pdfkit'); // 👈 Import correcto de CommonJS

const PdfPrinter = require('pdfmake');

const fonts = {
  DejaVu: {
    normal: '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    bold: '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    italics: '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    bolditalics: '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
  },
};

const printer = new PdfPrinter(fonts);

export function createPdf(docDefinition: TDocumentDefinitions): Promise<Buffer> {
  const pdfDoc: InstanceType<typeof PDFDocument> = printer.createPdfKitDocument(docDefinition);
  const chunks: Buffer[] = [];

  return new Promise((resolve, reject) => {
    pdfDoc.on('data', (chunk: Buffer) => chunks.push(chunk));
    pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
    pdfDoc.on('error', reject);
    pdfDoc.end();
  });
}
