import "server-only";

import { createMailTransporter } from "@/lib/mail";

export async function envoyerDossierComptable(params: {
  to: string;
  comptableNom: string;
  periodeLabel: string;
  zipFilename: string;
  zipBuffer: Buffer;
}) {
  const { transporter, from } = await createMailTransporter();

  const subject = `Dossier comptable FacturaPro — ${params.periodeLabel}`;
  const text = `Bonjour ${params.comptableNom},

Veuillez trouver ci-joint le dossier comptable pour la période : ${params.periodeLabel}.

Cordialement,
FacturaPro`;

  const html = `<p>Bonjour ${params.comptableNom},</p>
<p>Veuillez trouver ci-joint le dossier comptable pour la période : <strong>${params.periodeLabel}</strong>.</p>
<p>Cordialement,<br/>FacturaPro</p>`;

  await transporter.sendMail({
    from,
    to: params.to,
    subject,
    text,
    html,
    attachments: [
      {
        filename: params.zipFilename,
        content: params.zipBuffer,
        contentType: "application/zip",
      },
    ],
  });
}
