import { NextResponse } from "next/server";

import { getFacturePdfData } from "@/lib/pdf/get-document-pdf-data";
import { renderDocumentPdf } from "@/lib/pdf/render-document-pdf";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const data = await getFacturePdfData(id);

  if (!data) {
    return NextResponse.json(
      { error: "Facture introuvable." },
      { status: 404 },
    );
  }

  const buffer = await renderDocumentPdf(data);
  const filename = `${data.numero.replace(/\s+/g, "-")}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
