import { addDays, format, parseISO } from "date-fns";
import { categoryForChecklist, defaultPermissions } from "@/lib/document-meta";
import type { AccessLevel, VaultDocument } from "@/types/document";
import { initialApplications } from "./applications";
import { initialClients } from "./clients";
import { getStaff } from "./people";
import { officerPrincipalId, staffPrincipalId } from "./principals";

const sarah = staffPrincipalId("sarah");
const alistair = officerPrincipalId("alistair");

/** The five documents of APP-2026-0842. The first four match Figma. */
const app0842Docs: VaultDocument[] = [
  {
    id: "DOC-9921",
    applicationId: "APP-2026-0842",
    checklistItemId: "APP-2026-0842-doc-3",
    fileName: "Bank_Statement_90d_v2.pdf",
    fileType: "pdf",
    sizeLabel: "2.4 MB",
    format: "PDF/A",
    category: "Bank Statement",
    version: "v2.0",
    status: "correction_needed",
    accessLevel: "case_authorized",
    expiry: "2027-03-06",
    updated: "2026-12-07",
    uploadedBy: "Sarah Jenkins",
    versions: [
      { version: "v2.0", date: "2026-12-07", by: "Sarah J." },
      { version: "v1.0", date: "2026-12-02", by: "Sarah J." },
    ],
    review: {
      author: "Alistair Sterling",
      role: "UK",
      officer: true,
      text: "Page 4 of the 90-day statement lacks an official bank branch stamp or digital verification QR. Please upload certified copy.",
    },
    previewNote: "Page 4 flagged for missing bank stamp",
    permissions: defaultPermissions("case_authorized", sarah, alistair),
  },
  {
    id: "DOC-9917",
    applicationId: "APP-2026-0842",
    checklistItemId: "APP-2026-0842-doc-1",
    fileName: "Passport_BioPage_P88492014.pdf",
    fileType: "pdf",
    sizeLabel: "1.1 MB",
    format: "PDF",
    category: "Passport",
    version: "v2.0",
    status: "approved",
    accessLevel: "view_only_pii",
    expiry: "2031-08-14",
    updated: "2026-12-03",
    uploadedBy: "Sarah Jenkins",
    versions: [
      { version: "v2.0", date: "2026-12-03", by: "Sarah J." },
      { version: "v1.0", date: "2026-11-28", by: "Sarah J." },
    ],
    permissions: defaultPermissions("view_only_pii", sarah, alistair),
  },
  {
    id: "DOC-9918",
    applicationId: "APP-2026-0842",
    checklistItemId: "APP-2026-0842-doc-2",
    fileName: "CoS_Certificate_UK9914.pdf",
    fileType: "pdf",
    sizeLabel: "0.8 MB",
    format: "PDF",
    category: "Visa Form",
    version: "v1.0",
    status: "approved",
    accessLevel: "case_authorized",
    expiry: "2027-03-01",
    updated: "2026-12-02",
    uploadedBy: "Marcus Vance",
    versions: [{ version: "v1.0", date: "2026-12-02", by: "Marcus V." }],
    permissions: defaultPermissions("case_authorized", sarah, alistair),
  },
  {
    id: "DOC-9919",
    applicationId: "APP-2026-0842",
    checklistItemId: "APP-2026-0842-doc-4",
    fileName: "Employment_Contract_GulfMed.pdf",
    fileType: "pdf",
    sizeLabel: "1.6 MB",
    format: "PDF",
    category: "Employment",
    version: "v1.0",
    status: "approved",
    accessLevel: "restricted",
    expiry: null,
    updated: "2026-12-02",
    uploadedBy: "Sarah Jenkins",
    versions: [{ version: "v1.0", date: "2026-12-02", by: "Sarah J." }],
    permissions: defaultPermissions("restricted", sarah, alistair),
  },
  {
    id: "DOC-9920",
    applicationId: "APP-2026-0842",
    checklistItemId: "APP-2026-0842-doc-5",
    fileName: "Police_Clearance_UAE.pdf",
    fileType: "pdf",
    sizeLabel: "0.9 MB",
    format: "PDF",
    category: "Visa Form",
    version: "v1.0",
    status: "approved",
    accessLevel: "case_authorized",
    expiry: "2027-06-30",
    updated: "2026-12-02",
    uploadedBy: "Sarah Jenkins",
    versions: [{ version: "v1.0", date: "2026-12-02", by: "Sarah J." }],
    permissions: defaultPermissions("case_authorized", sarah, alistair),
  },
];

const derivedApplicationIds = [
  "APP-2026-0839",
  "APP-2026-0831",
  "APP-2026-0827",
  "APP-2025-0411",
  "APP-2026-0790",
  "APP-2025-0366",
];

const knownFileNames: Record<string, string> = {
  "Proof of Funds (Last 90 Days)": "Bank_Statement_90d.pdf",
  "Employment Contract & Salary Letter": "Employment_Contract.pdf",
  "Sponsorship / Invitation Letter": "Sponsorship_Letter.pdf",
  "Police Clearance Certificate": "Police_Clearance.pdf",
};

let sequence = 9930;

/** Builds documents from an application's checklist so both screens start in agreement. */
function deriveDocuments(applicationId: string): VaultDocument[] {
  const app = initialApplications.find((entry) => entry.id === applicationId);
  if (!app) return [];
  const client = initialClients.find((entry) => entry.id === app.clientId);
  const staff = getStaff(app.staffId);

  return app.checklist
    .filter((item) => item.status !== "pending")
    .map((item): VaultDocument => {
      const category = categoryForChecklist(item.name);
      const accessLevel: AccessLevel =
        category === "Passport"
          ? "view_only_pii"
          : category === "Employment"
            ? "restricted"
            : "case_authorized";
      const seq = sequence++;
      const fileName =
        category === "Passport"
          ? `Passport_BioPage_${(client?.passportNo ?? "P00000000").replace("-", "")}.pdf`
          : (knownFileNames[item.name] ??
            `${item.name.replace(/\W+/g, "_")}.pdf`);

      return {
        id: `DOC-${seq}`,
        applicationId: app.id,
        checklistItemId: item.id,
        fileName,
        fileType: "pdf",
        sizeLabel: `${(0.6 + (seq % 20) / 10).toFixed(1)} MB`,
        format: "PDF",
        category,
        version: "v1.0",
        status: item.status === "verified" ? "approved" : "correction_needed",
        accessLevel,
        expiry:
          category === "Passport"
            ? (client?.passportExpiry ?? null)
            : category === "Bank Statement"
              ? format(addDays(parseISO(app.submitted), 90), "yyyy-MM-dd")
              : null,
        updated: app.submitted,
        uploadedBy: staff.name,
        versions: [
          { version: "v1.0", date: app.submitted, by: staff.shortName },
        ],
        permissions: defaultPermissions(
          accessLevel,
          staffPrincipalId(app.staffId),
          officerPrincipalId(app.officerId),
        ),
      };
    });
}

export const initialDocuments: VaultDocument[] = [
  ...app0842Docs,
  ...derivedApplicationIds.flatMap(deriveDocuments),
];
