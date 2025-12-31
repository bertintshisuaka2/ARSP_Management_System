import mysql from "mysql2/promise";

const connection = await mysql.createConnection(process.env.DATABASE_URL);

const initialCompanies = [
  { name: "Tenke Fungurume Mining", code: "TFM", location: "Fungurume, Lualaba", status: "active" },
  { name: "Kamoto Copper Company", code: "KCC", location: "Kolwezi, Lualaba", status: "active" },
  { name: "Kamoa Copper", code: "KAMOA", location: "Kolwezi, Lualaba", status: "active" },
  { name: "MMG Kinsevere", code: "MMG", location: "Kinsevere, Lualaba", status: "active" },
  { name: "Mutanda Mining", code: "MMI", location: "Mutanda, Lualaba", status: "active" },
  { name: "Metacol Mining", code: "METACOL", location: "Kolwezi, Lualaba", status: "active" },
  { name: "Sicomines", code: "SICOMINES", location: "Kolwezi, Lualaba", status: "active" },
  { name: "Boss Mining", code: "BOSS", location: "Lubumbashi, Lualaba", status: "active" },
  { name: "Ruashi Mining", code: "RUASHI", location: "Lubumbashi, Lualaba", status: "active" },
];

async function seed() {
  console.log("Seeding companies...");
  for (const company of initialCompanies) {
    const sql = `INSERT INTO companies (name, code, location, status) VALUES ('${company.name}', '${company.code}', '${company.location}', '${company.status}') ON DUPLICATE KEY UPDATE status = '${company.status}'`;
    await connection.execute(sql);
    console.log(`✓ ${company.name} (${company.code})`);
  }
  console.log("Seeding complete!");
  await connection.end();
}

seed().catch(console.error);
