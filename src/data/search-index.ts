export type SearchRecord = {
  id: string;
  label: string;
  hint: string;
  href: string;
};

/** Mock records for the global search. Real detail routes arrive in later phases. */
export const searchRecords: SearchRecord[] = [
  {
    id: "r-client-tariq",
    label: "Tariq Al-Mansoor",
    hint: "Client · United Arab Emirates",
    href: "/clients",
  },
  {
    id: "r-client-elena",
    label: "Elena Rostova",
    hint: "Client · Sweden",
    href: "/clients",
  },
  {
    id: "r-app-0842",
    label: "APP-2026-0842",
    hint: "Application · UK Skilled Worker",
    href: "/applications",
  },
  {
    id: "r-app-0839",
    label: "APP-2026-0839",
    hint: "Application · Germany EU",
    href: "/applications",
  },
  {
    id: "r-app-0831",
    label: "APP-2026-0831",
    hint: "Application · Canada Express",
    href: "/applications",
  },
  {
    id: "r-doc-bank",
    label: "Bank_Statement_90d_v2.pdf",
    hint: "Document · APP-2026-0842",
    href: "/documents",
  },
  {
    id: "r-member-sarah",
    label: "Sarah Jenkins",
    hint: "Team member · Agency staff",
    href: "/team",
  },
  {
    id: "r-member-alistair",
    label: "Alistair Sterling",
    hint: "Country officer · UK & Ireland",
    href: "/team",
  },
];
