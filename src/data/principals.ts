import { countryOfficers, staffMembers, type Jurisdiction } from "./people";

export type Principal = {
  id: string;
  name: string;
  roleLabel: string;
  kind: "owner" | "staff" | "officer";
};

const countryShort: Record<Jurisdiction, string> = {
  "United Kingdom": "UK",
  Germany: "DE",
  Canada: "CA",
  Australia: "AU",
  France: "FR",
};

/** The signed-in user in this simulated build. */
export const CURRENT_USER_ID = "owner:elena";

export const staffPrincipalId = (staffId: string) => `staff:${staffId}`;
export const officerPrincipalId = (officerId: string) => `officer:${officerId}`;

export const principals: Principal[] = [
  {
    id: CURRENT_USER_ID,
    name: "Elena Vance",
    roleLabel: "Agency Owner",
    kind: "owner",
  },
  ...staffMembers.map((member) => ({
    id: staffPrincipalId(member.id),
    name: member.name,
    roleLabel: "Staff",
    kind: "staff" as const,
  })),
  ...countryOfficers.map((officer) => ({
    id: officerPrincipalId(officer.id),
    name: officer.name,
    roleLabel: `${countryShort[officer.country]} Officer`,
    kind: "officer" as const,
  })),
];

export function getPrincipal(id: string): Principal | undefined {
  return principals.find((principal) => principal.id === id);
}
