import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL environment variable not set");
  process.exit(1);
}

async function seedProviders() {
  let connection;
  try {
    connection = await mysql.createConnection({
      uri: DATABASE_URL,
      ssl: {
        rejectUnauthorized: false,
      },
    });

    console.log("✓ Connected to database");
    console.log("🌱 Seeding 8 sample providers...\n");

    // Sample provider data
    const providers = [
      {
        name: "Dr. Sarah Johnson",
        email: "sarah.johnson@afya.com",
        password: "hashed_password_1",
        role: "psychiatrist",
        bio: "Experienced psychiatrist specializing in depression and anxiety disorders",
        location: "Nairobi, Kenya",
        sessionFeeKes: 2500,
        yearsOfExperience: 12,
        primarySpecialty: "psychiatry",
        visitMode: "both",
        inPersonAddress: "123 Medical Plaza, Nairobi",
      },
      {
        name: "Dr. James Kariuki",
        email: "james.kariuki@afya.com",
        password: "hashed_password_2",
        role: "psychiatrist",
        bio: "Cardiologist with 15 years of experience in heart disease management",
        location: "Nairobi, Kenya",
        sessionFeeKes: 3000,
        yearsOfExperience: 15,
        primarySpecialty: "cardiology",
        visitMode: "telehealth_only",
        inPersonAddress: null,
      },
      {
        name: "Dr. Emily Okonkwo",
        email: "emily.okonkwo@afya.com",
        password: "hashed_password_3",
        role: "psychiatrist",
        bio: "Dermatologist specializing in acne, eczema, and skin conditions",
        location: "Nairobi, Kenya",
        sessionFeeKes: 2000,
        yearsOfExperience: 8,
        primarySpecialty: "dermatology",
        visitMode: "both",
        inPersonAddress: "456 Skin Care Center, Nairobi",
      },
      {
        name: "Dr. Michael Kipchoge",
        email: "michael.kipchoge@afya.com",
        password: "hashed_password_4",
        role: "psychiatrist",
        bio: "Orthopedic surgeon specializing in sports injuries and joint replacement",
        location: "Nairobi, Kenya",
        sessionFeeKes: 3500,
        yearsOfExperience: 10,
        primarySpecialty: "orthopedics",
        visitMode: "in_person_only",
        inPersonAddress: "789 Orthopedic Clinic, Nairobi",
      },
      {
        name: "Dr. Amara Osei",
        email: "amara.osei@afya.com",
        password: "hashed_password_5",
        role: "psychiatrist",
        bio: "Neurologist specializing in migraine, epilepsy, and neurological disorders",
        location: "Nairobi, Kenya",
        sessionFeeKes: 2800,
        yearsOfExperience: 11,
        primarySpecialty: "neurology",
        visitMode: "both",
        inPersonAddress: "321 Neuro Center, Nairobi",
      },
      {
        name: "Dr. David Mwangi",
        email: "david.mwangi@afya.com",
        password: "hashed_password_6",
        role: "psychiatrist",
        bio: "General Practitioner providing comprehensive primary care",
        location: "Nairobi, Kenya",
        sessionFeeKes: 1500,
        yearsOfExperience: 7,
        primarySpecialty: "general_practice",
        visitMode: "both",
        inPersonAddress: "555 Health Clinic, Nairobi",
      },
      {
        name: "Dr. Lisa Kiplagat",
        email: "lisa.kiplagat@afya.com",
        password: "hashed_password_7",
        role: "psychiatrist",
        bio: "Pediatrician specializing in child health and development",
        location: "Nairobi, Kenya",
        sessionFeeKes: 2000,
        yearsOfExperience: 9,
        primarySpecialty: "pediatrics",
        visitMode: "both",
        inPersonAddress: "888 Children's Hospital, Nairobi",
      },
      {
        name: "Dr. Robert Kipchoge",
        email: "robert.kipchoge@afya.com",
        password: "hashed_password_8",
        role: "psychiatrist",
        bio: "Gastroenterologist specializing in digestive disorders",
        location: "Nairobi, Kenya",
        sessionFeeKes: 2600,
        yearsOfExperience: 10,
        primarySpecialty: "gastroenterology",
        visitMode: "both",
        inPersonAddress: "222 GI Clinic, Nairobi",
      },
    ];

    // Insert users and providers
    for (const provider of providers) {
      const userQuery = `
        INSERT INTO users (name, email, passwordHash, role, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, NOW(), NOW())
      `;

      const [userResult] = await connection.execute(userQuery, [
        provider.name,
        provider.email,
        provider.password,
        provider.role,
      ]);

      const userId = userResult.insertId;

      // Insert psychiatrist record
      const psychiatristQuery = `
        INSERT INTO psychiatrists (
          userId, bio, location, sessionFeeKes, yearsOfExperience,
          primarySpecialty, visitMode, inPersonAddress, approvalStatus, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `;

      await connection.execute(psychiatristQuery, [
        userId,
        provider.bio,
        provider.location,
        provider.sessionFeeKes,
        provider.yearsOfExperience,
        provider.primarySpecialty,
        provider.visitMode,
        provider.inPersonAddress,
        'approved',
      ]);

      console.log(`  ✓ ${provider.name} (${provider.primarySpecialty})`);
    }

    console.log("\n✅ All providers seeded successfully!");
    console.log("🔍 Search functionality is now active with 8 providers.\n");
  } catch (error) {
    console.error("❌ Error seeding providers:", error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

seedProviders().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
