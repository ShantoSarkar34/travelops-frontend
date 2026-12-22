import { addDays, format, parseISO } from "date-fns";
import { createRng, int, pick } from "@/lib/seeded";
import type { Client, ClientStatus, PaymentState } from "@/types/client";
import { staffMembers } from "./people";

export const TOTAL_CLIENTS = 1248;

type Pool = {
  nationality: string;
  dial: string;
  first: string;
  last: string;
};

const pools: Pool[] = [
  {
    nationality: "United Arab Emirates",
    dial: "+971 50",
    first: "Omar Khalid Fatima Layla Yusuf Noor Hamdan Mariam Saeed Rashid",
    last: "Al-Mansoor Al-Farsi Al-Hashimi Al-Suwaidi Al-Nuaimi Al-Marri Al-Kaabi Al-Zaabi Al-Falasi Al-Shamsi",
  },
  {
    nationality: "Sweden",
    dial: "+46 70",
    first: "Erik Astrid Lars Ingrid Oskar Freja Nils Sofia Anders Maja",
    last: "Lindqvist Johansson Bergstrom Nilsson Eklund Holm Sandberg Larsson Dahl Ekstrom",
  },
  {
    nationality: "Japan",
    dial: "+81 90",
    first: "Kaito Haruka Takeshi Yuki Hiroshi Aiko Ren Sakura Daiki Mei",
    last: "Tanaka Watanabe Yamamoto Kobayashi Sato Nakamura Ito Suzuki Matsumoto Hayashi",
  },
  {
    nationality: "Nigeria",
    dial: "+234 80",
    first: "Chiamaka Chidi Ngozi Tunde Folake Emeka Aisha Kelechi Yemi Ifeoma",
    last: "Adeyemi Balogun Nwosu Okeke Eze Abubakar Adebayo Ogunleye Obi Bello",
  },
  {
    nationality: "Chile",
    dial: "+56 9",
    first:
      "Matias Camila Sofia Joaquin Valentina Diego Francisca Tomas Catalina Benjamin",
    last: "Rojas Munoz Soto Contreras Fuentes Vargas Pizarro Araya Tapia Reyes",
  },
  {
    nationality: "India",
    dial: "+91 98",
    first: "Arjun Ananya Rohan Kavya Vikram Meera Rahul Ishita Aditya Neha",
    last: "Sharma Mehta Iyer Reddy Nair Gupta Kapoor Singh Joshi Bose",
  },
  {
    nationality: "Brazil",
    dial: "+55 11",
    first:
      "Lucas Beatriz Gabriel Juliana Rafael Mariana Thiago Larissa Felipe Isabela",
    last: "Oliveira Costa Pereira Almeida Carvalho Ribeiro Ferreira Barbosa Moreira Teixeira",
  },
  {
    nationality: "Egypt",
    dial: "+20 10",
    first: "Ahmed Mona Karim Hana Tarek Salma Mostafa Dina Youssef Nadia",
    last: "Hassan Mahmoud Farouk Nasser Saleh Ibrahim Soliman Fahmy Mansour Aziz",
  },
  {
    nationality: "Pakistan",
    dial: "+92 300",
    first: "Bilal Ayesha Hassan Sana Usman Zara Imran Hira Faisal Maryam",
    last: "Khan Malik Qureshi Siddiqui Chaudhry Sheikh Raza Butt Hussain Awan",
  },
  {
    nationality: "Philippines",
    dial: "+63 917",
    first:
      "Miguel Angelica Jose Maricel Paolo Bianca Carlo Jasmine Noel Katrina",
    last: "Santos Reyes Cruz Bautista Garcia Mendoza Aquino Villanueva Ramos Castillo",
  },
  {
    nationality: "Turkey",
    dial: "+90 532",
    first: "Emre Elif Burak Zeynep Can Selin Mert Defne Kerem Ayse",
    last: "Yilmaz Kaya Demir Celik Sahin Arslan Dogan Aydin Ozturk Polat",
  },
  {
    nationality: "Bangladesh",
    dial: "+880 17",
    first: "Rahim Nusrat Tanvir Farhana Sabbir Tasnim Arif Mitu Rafiq Sultana",
    last: "Rahman Hossain Chowdhury Ahmed Islam Karim Begum Siddique Khatun Mia",
  },
];

const parsedPools = pools.map((pool) => ({
  nationality: pool.nationality,
  dial: pool.dial,
  firstNames: pool.first.split(" "),
  lastNames: pool.last.split(" "),
}));

export const nationalities = parsedPools.map((pool) => pool.nationality).sort();

export function shortNationality(nationality: string): string {
  return nationality === "United Arab Emirates" ? "UAE" : nationality;
}

const emailDomains = ["gmail.com", "outlook.com", "proton.me", "yahoo.com"];

const timelineTemplates = [
  { text: "uploaded Passport_Scan.pdf", tone: "brand" },
  { text: "verified the bank statement", tone: "success" },
  { text: "requested a document correction", tone: "warning" },
  { text: "logged a call with the client", tone: "slate" },
] as const;

/** The five clients shown in Figma. Their data is fixed. */
const fixedClients: Client[] = [
  {
    id: "CL-1049",
    name: "Tariq Al-Mansoor",
    email: "t.almansoor@gulfmed.ae",
    phone: "+971 50 482 9104",
    nationality: "United Arab Emirates",
    passportNo: "P-88492014",
    passportExpiry: "2031-08-14",
    staffId: "sarah",
    status: "active",
    lastActivity: "2026-12-07",
    documents: { verified: 6, total: 8, pendingReview: 2 },
    payment: { total: 4850, state: "paid" },
    note: "Client traveling to London on 22 Jan 2027; expedite UK CoS verification with Officer A. Sterling.",
    timeline: [
      {
        id: "CL-1049-t1",
        actor: "Sarah J.",
        text: "uploaded Employment_Letter.pdf",
        when: "2h ago",
        tone: "brand",
      },
      {
        id: "CL-1049-t2",
        actor: "System",
        text: "sent biometric reminder email",
        when: "Yesterday",
        tone: "slate",
      },
    ],
  },
  {
    id: "CL-1048",
    name: "Elena Rostova",
    email: "elena.rostova@nordictech.se",
    phone: "+46 70 555 0148",
    nationality: "Sweden",
    passportNo: "P-51230987",
    passportExpiry: "2030-03-21",
    staffId: "marcus",
    status: "active",
    lastActivity: "2026-12-06",
    documents: { verified: 5, total: 7, pendingReview: 1 },
    payment: { total: 3900, state: "paid" },
    note: "Prefers email contact. German Blue Card employer letter is pending translation.",
    timeline: [
      {
        id: "CL-1048-t1",
        actor: "Marcus V.",
        text: "verified the employer letter",
        when: "Yesterday",
        tone: "success",
      },
      {
        id: "CL-1048-t2",
        actor: "System",
        text: "sent document checklist reminder",
        when: "2d ago",
        tone: "slate",
      },
    ],
  },
  {
    id: "CL-1045",
    name: "Kenji Takahashi",
    email: "k.takahashi@kuroda.jp",
    phone: "+81 90 4412 7781",
    nationality: "Japan",
    passportNo: "TK-4417520",
    passportExpiry: "2029-11-02",
    staffId: "priya",
    status: "onboarding",
    lastActivity: "2026-12-05",
    documents: { verified: 3, total: 8, pendingReview: 2 },
    payment: { total: 2400, state: "partial" },
    timeline: [
      {
        id: "CL-1045-t1",
        actor: "Priya P.",
        text: "completed the onboarding call",
        when: "2d ago",
        tone: "success",
      },
      {
        id: "CL-1045-t2",
        actor: "Priya P.",
        text: "requested a police certificate",
        when: "3d ago",
        tone: "warning",
      },
    ],
  },
  {
    id: "CL-1041",
    name: "Amara Okafor",
    email: "amara.okafor@lagosbio.ng",
    phone: "+234 80 3321 9045",
    nationality: "Nigeria",
    passportNo: "A-09981744",
    passportExpiry: "2032-06-18",
    staffId: "david",
    status: "active",
    lastActivity: "2026-12-04",
    documents: { verified: 9, total: 10, pendingReview: 1 },
    payment: { total: 7200, state: "paid" },
    note: "Returning client. Subclass 482 approved; student visa for dependant is in processing.",
    timeline: [
      {
        id: "CL-1041-t1",
        actor: "David K.",
        text: "sent the approval notice",
        when: "3d ago",
        tone: "success",
      },
      {
        id: "CL-1041-t2",
        actor: "System",
        text: "recorded the final payment",
        when: "4d ago",
        tone: "slate",
      },
    ],
  },
  {
    id: "CL-1037",
    name: "Mateo Silva",
    email: "msilva@andesventures.cl",
    phone: "+56 9 5510 2284",
    nationality: "Chile",
    passportNo: "C-77420156",
    passportExpiry: "2028-09-30",
    staffId: "sarah",
    status: "inactive",
    lastActivity: "2026-11-28",
    documents: { verified: 2, total: 6, pendingReview: 0 },
    payment: { total: 0, state: "due" },
    timeline: [
      {
        id: "CL-1037-t1",
        actor: "Sarah J.",
        text: "logged a call with the client",
        when: "3w ago",
        tone: "slate",
      },
    ],
  },
];

const fixedById = new Map(fixedClients.map((client) => [client.id, client]));

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z-]/g, "");
}

function pad(value: number): string {
  return String(value).padStart(4, "0");
}

function buildClient(number: number): Client {
  const rng = createRng(number * 7919 + 13);
  const pool = parsedPools[number % parsedPools.length];
  const k = Math.floor(number / parsedPools.length);
  const first = pool.firstNames[k % 10];
  const last = pool.lastNames[(Math.floor(k / 10) + (k % 10)) % 10];
  const staff = staffMembers[number % staffMembers.length];

  const statusRoll = rng();
  const status: ClientStatus =
    statusRoll < 0.7 ? "active" : statusRoll < 0.88 ? "onboarding" : "inactive";

  const totalDocs = int(rng, 6, 10);
  const verified = int(rng, Math.floor(totalDocs * 0.4), totalDocs);
  const paymentRoll = rng();
  const payment: PaymentState =
    paymentRoll < 0.65 ? "paid" : paymentRoll < 0.85 ? "partial" : "due";
  const template = pick(rng, timelineTemplates);
  const id = `CL-${pad(number)}`;

  return {
    id,
    name: `${first} ${last}`,
    email: `${slug(first)}.${slug(last)}@${emailDomains[number % emailDomains.length]}`,
    phone: `${pool.dial} ${int(rng, 100, 999)} ${int(rng, 1000, 9999)}`,
    nationality: pool.nationality,
    passportNo: `${pick(rng, ["P", "A", "K", "M", "R"])}-${int(rng, 10000000, 99999999)}`,
    passportExpiry: format(
      addDays(parseISO("2027-01-01"), int(rng, 0, 2900)),
      "yyyy-MM-dd",
    ),
    staffId: staff.id,
    status,
    lastActivity: format(
      addDays(parseISO("2026-01-05"), int(rng, 0, 326)),
      "yyyy-MM-dd",
    ),
    documents: {
      verified,
      total: totalDocs,
      pendingReview: Math.min(int(rng, 0, 3), totalDocs - verified),
    },
    payment: { total: int(rng, 24, 196) * 50, state: payment },
    timeline: [
      {
        id: `${id}-t1`,
        actor: staff.shortName,
        text: template.text,
        when: `${int(rng, 1, 23)}h ago`,
        tone: template.tone,
      },
      {
        id: `${id}-t2`,
        actor: "System",
        text: "sent biometric reminder email",
        when: "Yesterday",
        tone: "slate",
      },
    ],
  };
}

export const initialClients: Client[] = Array.from(
  { length: TOTAL_CLIENTS },
  (_, index) => {
    const number = index + 1;
    const id = `CL-${pad(number)}`;
    return fixedById.get(id) ?? buildClient(number);
  },
);
