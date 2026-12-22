import { create } from "zustand";
import { initialClients } from "@/data/clients";
import { REFERENCE_DATE } from "@/data/dashboard";
import type { Client, ClientStatus } from "@/types/client";

export type NewClientInput = Pick<
  Client,
  | "name"
  | "email"
  | "phone"
  | "nationality"
  | "passportNo"
  | "passportExpiry"
  | "staffId"
>;

type ClientsState = {
  clients: Client[];
  addClient: (input: NewClientInput) => Client;
  setStatus: (ids: string[], status: ClientStatus) => void;
  reassignStaff: (ids: string[], staffId: string) => void;
};

export const useClientsStore = create<ClientsState>((set, get) => ({
  clients: initialClients,

  addClient: (input) => {
    const maxNumber = get().clients.reduce(
      (max, client) => Math.max(max, Number(client.id.slice(3))),
      0,
    );
    const id = `CL-${String(maxNumber + 1).padStart(4, "0")}`;
    const client: Client = {
      ...input,
      id,
      status: "onboarding",
      lastActivity: REFERENCE_DATE,
      documents: { verified: 0, total: 8, pendingReview: 0 },
      payment: { total: 0, state: "due" },
      timeline: [
        {
          id: `${id}-created`,
          actor: "System",
          text: "created the client record",
          when: "Just now",
          tone: "success",
        },
      ],
    };
    set((state) => ({ clients: [client, ...state.clients] }));
    return client;
  },

  setStatus: (ids, status) =>
    set((state) => ({
      clients: state.clients.map((client) =>
        ids.includes(client.id) ? { ...client, status } : client,
      ),
    })),

  reassignStaff: (ids, staffId) =>
    set((state) => ({
      clients: state.clients.map((client) =>
        ids.includes(client.id) ? { ...client, staffId } : client,
      ),
    })),
}));
