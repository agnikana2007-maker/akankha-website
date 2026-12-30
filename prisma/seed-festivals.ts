import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 2027 festival data.
// CONFIRMED  = date appears on the Government of India central gazetted holiday list for 2027.
// ESTIMATED  = date comes from panchang/calendar publishers; confirm against state holiday notifications before selling dated packages.
// Re-run `npx tsx prisma/seed-festivals.ts` safely: existing rows (same name + start date) are updated, not duplicated.

const GAZETTE = "https://surveyofindia.gov.in/UserFiles/files/List%20of%20Holidays-2027.pdf";
const DRIK = "https://www.drikpanchang.com/calendars/indian/indiancalendar.html?year=2027";
const PROKERALA = "https://www.prokerala.com/calendar/hinducalendar-2027.html";
const TIMEANDDATE = "https://www.timeanddate.com/holidays/india/2027";

type Row = {
  name: string;
  state: string;
  start: string;
  end: string;
  certainty: "CONFIRMED" | "ESTIMATED";
  category: string;
  significance: string;
  sourceUrl: string;
};

const festivals: Row[] = [
  {
    name: "Pongal (Thai Pongal)",
    state: "Tamil Nadu",
    start: "2027-01-15",
    end: "2027-01-15",
    certainty: "ESTIMATED",
    category: "Harvest",
    significance: "Tamil harvest festival thanking the sun and farm animals; the main day is marked by cooking the first rice of the season.",
    sourceUrl: PROKERALA,
  },
  {
    name: "Holi",
    state: "Uttar Pradesh",
    start: "2027-03-21",
    end: "2027-03-23",
    certainty: "ESTIMATED",
    category: "Spring",
    significance: "Festival of colours and the triumph of good over evil. Holika Dahan is on the eve; the central gazetted holiday is 23 March while some calendars list the colour day as 22 March.",
    sourceUrl: GAZETTE,
  },
  {
    name: "Rath Yatra",
    state: "Odisha",
    start: "2027-07-05",
    end: "2027-07-05",
    certainty: "ESTIMATED",
    category: "Religious",
    significance: "Chariot festival of Lord Jagannath at Puri, where the deities are drawn through the streets on enormous wooden chariots.",
    sourceUrl: PROKERALA,
  },
  {
    name: "Ganesh Chaturthi",
    state: "Maharashtra",
    start: "2027-09-04",
    end: "2027-09-14",
    certainty: "ESTIMATED",
    category: "Religious",
    significance: "Ten-day celebration of Lord Ganesha with community pandals and processions, ending with immersion on 14 September.",
    sourceUrl: PROKERALA,
  },
  {
    name: "Onam (Thiruvonam)",
    state: "Kerala",
    start: "2027-09-12",
    end: "2027-09-12",
    certainty: "ESTIMATED",
    category: "Harvest",
    significance: "Kerala's harvest festival, known for the flower carpet (pookalam), the Onasadya feast, boat races and Kathakali.",
    sourceUrl: PROKERALA,
  },
  {
    name: "Durga Puja",
    state: "West Bengal",
    start: "2027-10-05",
    end: "2027-10-09",
    certainty: "ESTIMATED",
    category: "Religious",
    significance: "Bengal's largest festival, with elaborate community pandals, idol artistry, music and food. Ashtami falls on 7 October and Vijaya Dashami on 9 October.",
    sourceUrl: TIMEANDDATE,
  },
  {
    name: "Dussehra (Vijaya Dashami)",
    state: "Pan-India",
    start: "2027-10-09",
    end: "2027-10-09",
    certainty: "CONFIRMED",
    category: "Religious",
    significance: "Celebrates the victory of good over evil, with Ramlila performances and effigy burning in many regions.",
    sourceUrl: GAZETTE,
  },
  {
    name: "Diwali (Deepavali)",
    state: "Pan-India",
    start: "2027-10-29",
    end: "2027-10-29",
    certainty: "CONFIRMED",
    category: "Festival of lights",
    significance: "Festival of lights marked by lamps, rangoli, sweets and Lakshmi Puja. Related days run from Dhanteras on 27 October to Bhai Dooj on 31 October.",
    sourceUrl: GAZETTE,
  },
];

async function main() {
  for (const f of festivals) {
    const startDate = new Date(`${f.start}T00:00:00Z`);
    const endDate = new Date(`${f.end}T23:59:59Z`);
    const existing = await prisma.festival.findFirst({ where: { name: f.name, startDate } });
    const data = {
      name: f.name,
      state: f.state,
      startDate,
      endDate,
      certainty: f.certainty,
      access: "PUBLIC" as const,
      category: f.category,
      significance: f.significance,
      sourceUrl: f.sourceUrl,
    };
    if (existing) await prisma.festival.update({ where: { id: existing.id }, data });
    else await prisma.festival.create({ data });
  }
  console.log(`Loaded ${festivals.length} festivals for 2027.`);
}

main().finally(() => prisma.$disconnect());
