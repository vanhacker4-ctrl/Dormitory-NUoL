import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const directUrl = process.env.DATABASE_URL_UNPOOLED;
if (!directUrl) {
  console.error(
    "Missing DATABASE_URL_UNPOOLED.\n" +
      "1. Copy .env.example to .env.local\n" +
      "2. Set DATABASE_URL_UNPOOLED to your direct PostgreSQL/Neon connection string\n" +
      "3. Run: npm run db:migrate"
  );
  process.exit(1);
}

const DEMO_SEED_ROWS = [
  {
    id: "demo-stu-001",
    student_id: "NUOL-2026-001",
    full_name: "សុខ ដារ៉ា (Sok Dara)",
    gender: "male",
    date_of_birth: "2004-05-14",
    nationality: "Cambodian",
    phone_number: "+856 20 5510 2001",
    email: "sok.dara@nuol.edu.la",
    profile_photo: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Engineering",
    major: "Computer Engineering",
    academic_year: 3,
    scholarship_status: "full",
    building: "Dong Dok Dormitory A",
    floor: 2,
    room_number: "201",
    bed_number: 1,
    check_in_date: "2026-09-01",
    expected_check_out_date: "2027-06-30",
    accommodation_status: "staying",
    is_demo_data: true,
  },
  {
    id: "demo-stu-002",
    student_id: "NUOL-2026-002",
    full_name: "សំអាត វិបុល (Somath Vibol)",
    gender: "male",
    date_of_birth: "2005-02-19",
    nationality: "Lao",
    phone_number: "+856 20 5510 2002",
    email: "somath.vibol@nuol.edu.la",
    profile_photo: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Engineering",
    major: "Information Technology",
    academic_year: 2,
    scholarship_status: "partial",
    building: "Dong Dok Dormitory A",
    floor: 2,
    room_number: "201",
    bed_number: 2,
    check_in_date: "2026-09-01",
    expected_check_out_date: "2027-06-30",
    accommodation_status: "staying",
    is_demo_data: true,
  },
  {
    id: "demo-stu-003",
    student_id: "NUOL-2026-003",
    full_name: "ចាន់ធី សុភា (Chanthy Sophea)",
    gender: "female",
    date_of_birth: "2004-11-08",
    nationality: "Cambodian",
    phone_number: "+856 20 5510 2003",
    email: "chanthy.sophea@nuol.edu.la",
    profile_photo: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Economics & Business",
    major: "Finance & Banking",
    academic_year: 3,
    scholarship_status: "full",
    building: "Dong Dok Dormitory A",
    floor: 2,
    room_number: "205",
    bed_number: 1,
    check_in_date: "2026-09-02",
    expected_check_out_date: "2027-06-30",
    accommodation_status: "staying",
    is_demo_data: true,
  },
  {
    id: "demo-stu-004",
    student_id: "NUOL-2026-004",
    full_name: "ຄຳພອນ ວົງສະຫວັນ (Khamphone Vongsavanh)",
    gender: "female",
    date_of_birth: "2005-07-23",
    nationality: "Lao",
    phone_number: "+856 20 5510 2004",
    email: "khamphone.v@nuol.edu.la",
    profile_photo: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Architecture",
    major: "Urban Architecture",
    academic_year: 2,
    scholarship_status: "self_funded",
    building: "Dong Dok Dormitory A",
    floor: 2,
    room_number: "205",
    bed_number: 2,
    check_in_date: "2026-09-03",
    expected_check_out_date: "2027-06-30",
    accommodation_status: "staying",
    is_demo_data: true,
  },
  {
    id: "demo-stu-005",
    student_id: "NUOL-2026-005",
    full_name: "លី ម៉េងហួរ (Ly Menghour)",
    gender: "male",
    date_of_birth: "2003-09-12",
    nationality: "Cambodian",
    phone_number: "+856 20 5510 2005",
    email: "ly.menghour@nuol.edu.la",
    profile_photo: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Natural Sciences",
    major: "Applied Mathematics",
    academic_year: 4,
    scholarship_status: "full",
    building: "Dong Dok Dormitory A",
    floor: 1,
    room_number: "104",
    bed_number: 1,
    check_in_date: "2026-09-01",
    expected_check_out_date: "2027-07-15",
    accommodation_status: "staying",
    is_demo_data: true,
  },
  {
    id: "demo-stu-006",
    student_id: "NUOL-2026-006",
    full_name: "ພູມິນ ສີປະເສີດ (Phoumin Sipaseuth)",
    gender: "male",
    date_of_birth: "2006-01-30",
    nationality: "Lao",
    phone_number: "+856 20 5510 2006",
    email: "phoumin.s@nuol.edu.la",
    profile_photo: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Engineering",
    major: "Civil Engineering",
    academic_year: 1,
    scholarship_status: "partial",
    building: "Dong Dok Dormitory A",
    floor: 1,
    room_number: "105",
    bed_number: 1,
    check_in_date: "2026-09-05",
    expected_check_out_date: "2027-06-30",
    accommodation_status: "staying",
    is_demo_data: true,
  },
  {
    id: "demo-stu-007",
    student_id: "NUOL-2026-007",
    full_name: "រស្មី កញ្ញា (Reaksmey Kagna)",
    gender: "female",
    date_of_birth: "2003-04-04",
    nationality: "Cambodian",
    phone_number: "+856 20 5510 2007",
    email: "reaksmey.kagna@nuol.edu.la",
    profile_photo: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Law & Political Science",
    major: "International Relations",
    academic_year: 4,
    scholarship_status: "full",
    building: "Dong Dok Dormitory A",
    floor: 3,
    room_number: "307",
    bed_number: 1,
    check_in_date: "2026-09-01",
    expected_check_out_date: "2027-06-30",
    accommodation_status: "staying",
    is_demo_data: true,
  },
  {
    id: "demo-stu-008",
    student_id: "NUOL-2026-008",
    full_name: "សុវណ្ណ ប៊ុនធឿន (Sovann Bunthoeun)",
    gender: "male",
    date_of_birth: "2004-08-18",
    nationality: "Cambodian",
    phone_number: "+856 20 5510 2008",
    email: "sovann.b@nuol.edu.la",
    profile_photo: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Agriculture",
    major: "Agronomy",
    academic_year: 3,
    scholarship_status: "self_funded",
    building: "Dong Dok Dormitory A",
    floor: 3,
    room_number: "309",
    bed_number: 2,
    check_in_date: "2026-09-10",
    expected_check_out_date: "2027-07-01",
    accommodation_status: "pending",
    is_demo_data: true,
  },
  {
    id: "demo-stu-009",
    student_id: "NUOL-2025-109",
    full_name: "វណ្ណា ស្រីនីត (Vanna Sreynith)",
    gender: "female",
    date_of_birth: "2002-12-01",
    nationality: "Cambodian",
    phone_number: "+856 20 5510 1909",
    email: "vanna.sreynith@nuol.edu.la",
    profile_photo: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Letters",
    major: "English Literature",
    academic_year: 4,
    scholarship_status: "full",
    building: "Dong Dok Dormitory A",
    floor: 1,
    room_number: "109",
    bed_number: 1,
    check_in_date: "2025-09-01",
    expected_check_out_date: "2026-07-30",
    accommodation_status: "checked_out",
    is_demo_data: true,
  },
  {
    id: "demo-stu-010",
    student_id: "NUOL-2025-214",
    full_name: "ບຸນມີ ແກ້ວມະນີ (Bounmy Keomany)",
    gender: "male",
    date_of_birth: "2003-03-22",
    nationality: "Lao",
    phone_number: "+856 20 5510 1914",
    email: "bounmy.k@nuol.edu.la",
    profile_photo: "",
    university: "National University of Laos (NUOL)",
    faculty: "Faculty of Social Sciences",
    major: "Public Administration",
    academic_year: 4,
    scholarship_status: "partial",
    building: "Dong Dok Dormitory A",
    floor: 2,
    room_number: "216",
    bed_number: 1,
    check_in_date: "2025-09-05",
    expected_check_out_date: "2026-08-15",
    accommodation_status: "checked_out",
    is_demo_data: true,
  },
];

async function run() {
  const migrationsDir = path.join(rootDir, "db", "migrations");
  const migrationFiles = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const client = new Client({ connectionString: directUrl });
  await client.connect();
  try {
    await client.query("BEGIN");
    for (const fileName of migrationFiles) {
      const ddl = fs.readFileSync(path.join(migrationsDir, fileName), "utf8");
      await client.query(ddl);
    }

    const countRes = await client.query("SELECT COUNT(*)::int AS cnt FROM students");
    const existingCount = countRes.rows[0]?.cnt ?? 0;

    let seeded = 0;
    if (existingCount === 0) {
      for (const row of DEMO_SEED_ROWS) {
        await client.query(
          `INSERT INTO students (
            id, student_id, full_name, gender, date_of_birth, nationality,
            phone_number, email, profile_photo, university, faculty, major,
            academic_year, scholarship_status, building, floor, room_number,
            bed_number, check_in_date, expected_check_out_date,
            accommodation_status, is_demo_data
          ) VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22
          ) ON CONFLICT (id) DO NOTHING`,
          [
            row.id,
            row.student_id,
            row.full_name,
            row.gender,
            row.date_of_birth,
            row.nationality,
            row.phone_number,
            row.email,
            row.profile_photo,
            row.university,
            row.faculty,
            row.major,
            row.academic_year,
            row.scholarship_status,
            row.building,
            row.floor,
            row.room_number,
            row.bed_number,
            row.check_in_date,
            row.expected_check_out_date,
            row.accommodation_status,
            row.is_demo_data,
          ]
        );
        seeded += 1;
      }
    }

    await client.query("COMMIT");
    console.log(
      `Migration complete. Existing rows before run: ${existingCount}. Seeded demo rows: ${seeded}.`
    );
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
