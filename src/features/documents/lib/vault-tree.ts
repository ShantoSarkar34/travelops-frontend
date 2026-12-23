import { countryDistribution } from "@/data/dashboard";
import { jurisdictions, type Jurisdiction } from "@/data/people";
import type { Application } from "@/types/application";

const countryIds: Record<Jurisdiction, string> = {
  "United Kingdom": "uk",
  Canada: "ca",
  Germany: "de",
  France: "fr",
  Australia: "au",
};

export type VaultClientNode = {
  key: string;
  clientId: string;
  name: string;
  apps: string[];
};

export type VaultCountryNode = {
  key: string;
  name: Jurisdiction;
  /** Case count from the dashboard country distribution */
  cases: number;
  clients: VaultClientNode[];
};

export function buildVaultTree(
  applications: Application[],
): VaultCountryNode[] {
  return jurisdictions.map((name) => {
    const cases =
      countryDistribution.find((item) => item.id === countryIds[name])?.cases ??
      0;
    const clients = new Map<string, VaultClientNode>();
    for (const app of applications) {
      if (app.country !== name) continue;
      const node = clients.get(app.clientId) ?? {
        key: `client:${name}:${app.clientId}`,
        clientId: app.clientId,
        name: app.clientName,
        apps: [],
      };
      node.apps.push(app.id);
      clients.set(app.clientId, node);
    }
    return {
      key: `country:${name}`,
      name,
      cases,
      clients: [...clients.values()],
    };
  });
}

export function parentKeys(app: Application): string[] {
  return [`country:${app.country}`, `client:${app.country}:${app.clientId}`];
}
