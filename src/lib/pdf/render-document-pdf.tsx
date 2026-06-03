import { renderToBuffer } from "@react-pdf/renderer";

import { DocumentPdf } from "@/lib/pdf/document-pdf";
import type { DocumentPdfData } from "@/lib/pdf/types";

export async function renderDocumentPdf(data: DocumentPdfData) {
  return renderToBuffer(<DocumentPdf data={data} />);
}
