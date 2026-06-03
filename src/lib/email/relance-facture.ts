"use server";

import "server-only";

import { formatCurrency, formatDate } from "@/lib/format";
import { createMailTransporter } from "@/lib/mail";

interface RelanceFactureEmailParams {
  clientNom: string;
  clientEmail: string;
  numeroFacture: string;
  montant: number;
  dateEcheance: Date;
}

function buildRelanceHtml(params: RelanceFactureEmailParams) {
  const montant = formatCurrency(params.montant);
  const echeance = formatDate(params.dateEcheance);

  return `
<!DOCTYPE html>
<html lang="fr">
  <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2937;">
    <p>Bonjour ${params.clientNom},</p>
    <p>
      Nous nous permettons de vous rappeler que la facture
      <strong>${params.numeroFacture}</strong> d'un montant de
      <strong>${montant}</strong> était due au
      <strong>${echeance}</strong> et reste à ce jour impayée.
    </p>
    <p>
      Nous vous remercions de bien vouloir procéder au règlement dans les
      meilleurs délais. En cas de paiement déjà effectué, merci de ne pas
      tenir compte de ce message.
    </p>
    <p>
      Pour toute question, répondez directement à cet e-mail.
    </p>
    <p>Cordialement,<br />L'équipe FacturaPro</p>
  </body>
</html>
`.trim();
}

function buildRelanceText(params: RelanceFactureEmailParams) {
  const montant = formatCurrency(params.montant);
  const echeance = formatDate(params.dateEcheance);

  return `Bonjour ${params.clientNom},

Nous nous permettons de vous rappeler que la facture ${params.numeroFacture} d'un montant de ${montant} était due au ${echeance} et reste à ce jour impayée.

Nous vous remercions de bien vouloir procéder au règlement dans les meilleurs délais. En cas de paiement déjà effectué, merci de ne pas tenir compte de ce message.

Cordialement,
L'équipe FacturaPro`;
}

export async function envoyerRelanceFacture(params: RelanceFactureEmailParams) {
  const { transporter, from } = await createMailTransporter();
  const subject = `Relance — Facture ${params.numeroFacture} en attente de paiement`;

  await transporter.sendMail({
    from,
    to: params.clientEmail,
    subject,
    text: buildRelanceText(params),
    html: buildRelanceHtml(params),
  });
}
