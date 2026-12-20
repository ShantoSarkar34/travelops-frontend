export type Agency = {
  id: string;
  shortName: string;
  fullName: string;
  initial: string;
  role: string;
};

export const agencies: Agency[] = [
  {
    id: "meridian",
    shortName: "Meridian Global",
    fullName: "Meridian Global Mobility",
    initial: "M",
    role: "Agency Owner",
  },
  {
    id: "apex",
    shortName: "Apex Horizon",
    fullName: "Apex Horizon Travel",
    initial: "A",
    role: "Agency Owner",
  },
];

export const defaultAgencyId = "meridian";

export function getAgency(id: string): Agency {
  return agencies.find((agency) => agency.id === id) ?? agencies[0];
}
