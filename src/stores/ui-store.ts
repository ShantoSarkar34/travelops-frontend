import { create } from "zustand";
import { defaultAgencyId } from "@/data/agencies";

type UiState = {
  /** Tablet only: whether the icon rail is expanded into a full overlay. */
  navExpanded: boolean;
  setNavExpanded: (value: boolean) => void;
  agencyId: string;
  setAgencyId: (id: string) => void;
};

export const useUiStore = create<UiState>((set) => ({
  navExpanded: false,
  setNavExpanded: (value) => set({ navExpanded: value }),
  agencyId: defaultAgencyId,
  setAgencyId: (id) => set({ agencyId: id }),
}));
