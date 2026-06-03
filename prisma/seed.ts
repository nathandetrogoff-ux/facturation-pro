import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.facture.deleteMany();
  await prisma.devis.deleteMany();
  await prisma.client.deleteMany();

  const dupont = await prisma.client.create({
    data: {
      nom: "Dupont SARL",
      email: "contact@dupont.fr",
      telephone: "01 42 00 00 00",
      adresse: "12 rue de la Paix",
      ville: "Paris",
      codePostal: "75002",
    },
  });

  const martin = await prisma.client.create({
    data: {
      nom: "Martin & Co",
      email: "info@martin-co.fr",
      telephone: "04 78 00 00 00",
      adresse: "45 avenue des Champs",
      ville: "Lyon",
      codePostal: "69002",
    },
  });

  const tech = await prisma.client.create({
    data: {
      nom: "Tech Solutions",
      email: "hello@techsolutions.fr",
      telephone: "05 56 00 00 00",
      adresse: "8 quai des Chartrons",
      ville: "Bordeaux",
      codePostal: "33000",
    },
  });

  await prisma.devis.createMany({
    data: [
      {
        numero: "DEV-2026-001",
        clientId: dupont.id,
        date: new Date("2026-05-10"),
        montant: 4850,
        statut: "Envoyé",
        description: "Refonte site web vitrine",
      },
      {
        numero: "DEV-2026-002",
        clientId: martin.id,
        date: new Date("2026-05-08"),
        montant: 12300,
        statut: "Accepté",
        description: "Audit et conseil stratégique",
      },
      {
        numero: "DEV-2026-003",
        clientId: tech.id,
        date: new Date("2026-05-05"),
        montant: 7920,
        statut: "En attente",
        description: "Développement API REST",
      },
    ],
  });

  await prisma.facture.createMany({
    data: [
      {
        numero: "FAC-2026-001",
        clientId: martin.id,
        date: new Date("2026-05-01"),
        montant: 12300,
        statut: "Payée",
        dateEcheance: new Date("2026-05-31"),
      },
      {
        numero: "FAC-2026-002",
        clientId: dupont.id,
        date: new Date("2026-05-08"),
        montant: 4850,
        statut: "En attente",
        dateEcheance: new Date("2026-06-08"),
      },
      {
        numero: "FAC-2026-003",
        clientId: tech.id,
        date: new Date("2026-04-15"),
        montant: 7920,
        statut: "En retard",
        dateEcheance: new Date("2026-05-15"),
      },
    ],
  });

  console.log("✓ Seed terminé : 3 clients, 3 devis, 3 factures");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
