export type StaffMember = { id: string; name: string; shortName: string };

export const staffMembers: StaffMember[] = [
  { id: "sarah", name: "Sarah Jenkins", shortName: "Sarah J." },
  { id: "marcus", name: "Marcus Vance", shortName: "Marcus V." },
  { id: "priya", name: "Priya Patel", shortName: "Priya P." },
  { id: "david", name: "David Kim", shortName: "David K." },
];

export function getStaff(id: string): StaffMember {
  return staffMembers.find((member) => member.id === id) ?? staffMembers[0];
}

export type Jurisdiction =
  | "United Kingdom"
  | "Canada"
  | "Germany"
  | "France"
  | "Australia";

export const jurisdictions: Jurisdiction[] = [
  "United Kingdom",
  "Canada",
  "Germany",
  "France",
  "Australia",
];

export type CountryOfficer = {
  id: string;
  name: string;
  country: Jurisdiction;
};

export const countryOfficers: CountryOfficer[] = [
  { id: "alistair", name: "Alistair Sterling", country: "United Kingdom" },
  { id: "lukas", name: "Dr. Lukas Weber", country: "Germany" },
  { id: "claire", name: "Claire Tremblay", country: "Canada" },
  { id: "liam", name: "Liam Henderson", country: "Australia" },
  { id: "camille", name: "Camille Laurent", country: "France" },
];

export function getOfficer(id: string): CountryOfficer {
  return (
    countryOfficers.find((officer) => officer.id === id) ?? countryOfficers[0]
  );
}

export function officerForCountry(country: Jurisdiction): CountryOfficer {
  return (
    countryOfficers.find((officer) => officer.country === country) ??
    countryOfficers[0]
  );
}
