/**
 * Seed script to populate specializations table with comprehensive medical specialties
 * Run with: node server/seed-specialties.mjs
 */

import mysql from "mysql2/promise";
import { URL } from "url";

const SPECIALTIES = [
  // Mental Health
  { name: "Psychiatry", category: "mental_health" },
  { name: "Psychotherapy/Counseling", category: "mental_health" },
  { name: "Clinical Psychology", category: "mental_health" },

  // General Practice
  { name: "General Practice / Family Medicine", category: "general" },
  { name: "Pediatrics", category: "general" },
  { name: "Nursing Care", category: "general" },
  { name: "Clinical Officer", category: "general" },

  // Specialists
  { name: "Cardiology", category: "specialist" },
  { name: "Dermatology", category: "specialist" },
  { name: "Orthopedics", category: "specialist" },
  { name: "Neurology", category: "specialist" },
  { name: "Gastroenterology", category: "specialist" },
  { name: "Pulmonology", category: "specialist" },
  { name: "Endocrinology", category: "specialist" },
  { name: "Nephrology", category: "specialist" },
  { name: "Rheumatology", category: "specialist" },
  { name: "Oncology", category: "specialist" },
  { name: "Urology", category: "specialist" },
  { name: "Obstetrics & Gynecology", category: "specialist" },
  { name: "Infectious Diseases", category: "specialist" },
  { name: "Immunology & Allergy", category: "specialist" },
  { name: "Otolaryngology (ENT)", category: "specialist" },
  { name: "Ophthalmology", category: "specialist" },
  { name: "Dentistry", category: "specialist" },
  { name: "Geriatrics", category: "specialist" },
  { name: "Sports Medicine", category: "specialist" },
  { name: "Occupational Health", category: "specialist" },

  // Therapeutic
  { name: "Physical Therapy & Rehabilitation", category: "therapeutic" },
  { name: "Nutrition & Dietetics", category: "therapeutic" },
  { name: "Speech Therapy", category: "therapeutic" },
  { name: "Occupational Therapy", category: "therapeutic" },
];

async function seedSpecialties() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error("❌ DATABASE_URL environment variable not set");
    process.exit(1);
  }

  let connection;
  try {
    // Parse DATABASE_URL (mysql://user:password@host:port/database)
    const url = new URL(databaseUrl);
    const config = {
      host: url.hostname,
      user: url.username,
      password: url.password,
      database: url.pathname.slice(1),
      port: url.port ? parseInt(url.port) : 3306,
      waitForConnections: true,
      connectionLimit: 1,
      queueLimit: 0,
      ssl: {
        rejectUnauthorized: false,
      },
    };

    connection = await mysql.createConnection(config);
    console.log(`✅ Connected to database: ${config.database}`);

    console.log("🌱 Seeding specializations...");

    for (const specialty of SPECIALTIES) {
      try {
        const [result] = await connection.execute(
          "INSERT INTO specializations (name) VALUES (?) ON DUPLICATE KEY UPDATE name = name",
          [specialty.name]
        );
        console.log(`✅ ${specialty.name}`);
      } catch (error) {
        if (error.code !== "ER_DUP_ENTRY") {
          console.error(`⚠️  ${specialty.name}: ${error.message}`);
        }
      }
    }

    console.log("\n✅ Specializations seeded successfully!");
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

seedSpecialties();
