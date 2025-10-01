import { PrismaClient, Role, TypeContrat, StatutCycle, StatutBulletin, ModePaiement } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Création des entreprises
  const entreprise1 = await prisma.entreprise.create({
    data: {
      nom: "Tech Solutions",
      logo: "logo1.png",
      adresse: "Dakar Plateau",
      devise: "XOF",
      typePeriode: "mensuel",
    },
  });

  const entreprise2 = await prisma.entreprise.create({
    data: {
      nom: "Agro Business",
      logo: "logo2.png",
      adresse: "Thiès",
      devise: "XOF",
      typePeriode: "journalier",
    },
  });

  // Utilisateurs
  const utilisateursData = [
    { email: "superadmin@test.com", motDePasse: "hashedpass1", role: Role.SUPER_ADMIN, entrepriseId: entreprise1.id },
    { email: "admin@tech.com", motDePasse: "hashedpass2", role: Role.ADMIN, entrepriseId: entreprise1.id },
    { email: "caissier@tech.com", motDePasse: "hashedpass3", role: Role.CAISSIER, entrepriseId: entreprise1.id },
    { email: "admin@agro.com", motDePasse: "hashedpass4", role: Role.ADMIN, entrepriseId: entreprise2.id },
  ];

  for (const user of utilisateursData) {
    await prisma.utilisateur.upsert({
      where: { email: user.email },
      update: user,
      create: user,
    });
  }

  // Employés
  const employe1 = await prisma.employe.create({
    data: {
      nomComplet: "Mamadou Ndiaye",
      poste: "Développeur",
      typeContrat: TypeContrat.FIXE,
      montantBase: 300000,
      coordonnees: "UBA 12345",
      entrepriseId: entreprise1.id,
      statut: true,
    },
  });

  const employe2 = await prisma.employe.create({
    data: {
      nomComplet: "Fatou Diop",
      poste: "Comptable",
      typeContrat: TypeContrat.JOURNALIER,
      montantBase: 10000,
      coordonnees: "Orange Money 771234567",
      entrepriseId: entreprise1.id,
      statut: true,
    },
  });

  const employe3 = await prisma.employe.create({
    data: {
      nomComplet: "Ibrahima Sow",
      poste: "Consultant",
      typeContrat: TypeContrat.HONORAIRE,
      montantBase: 150000,
      entrepriseId: entreprise2.id,
      statut: false,
    },
  });

  // Cycle de paie
  const cycle1 = await prisma.cyclePaie.create({
    data: {
      annee: 2025,
      mois: 9,
      typeCycle: "mensuel",
      statut: StatutCycle.APPROUVE,
      entrepriseId: entreprise1.id,
    },
  });

  // Bulletins
  const bulletin1 = await prisma.bulletin.create({
    data: {
      brut: 300000,
      deductions: 20000,
      netAPayer: 280000,
      statut: StatutBulletin.EN_ATTENTE,
      employeId: employe1.id,
      cycleId: cycle1.id,
      joursTravailles: 22,
    },
  });

  const bulletin2 = await prisma.bulletin.create({
    data: {
      brut: 200000,
      deductions: 10000,
      netAPayer: 190000,
      statut: StatutBulletin.PARTIEL,
      employeId: employe2.id,
      cycleId: cycle1.id,
      joursTravailles: 20,
    },
  });

  // Paiements
  await prisma.paiement.createMany({
    data: [
      {
        montant: 100000,
        mode: ModePaiement.VIREMENT,
        bulletinId: bulletin2.id,
      },
      {
        montant: 280000,
        mode: ModePaiement.ESPECES,
        bulletinId: bulletin1.id,
      },
    ],
  });

  console.log("✅ Données de seed insérées avec succès !");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
