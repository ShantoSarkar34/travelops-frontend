import { create } from "zustand";

export type ToastTone = "success" | "info" | "error";

export type Toast = {
  id: number;
  message: string;
  tone: ToastTone;
};

type ToastState = {
  toasts: Toast[];
  push: (message: string, tone?: ToastTone) => void;
  dismiss: (id: number) => void;
};

let nextId = 1;

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (message, tone = "info") => {
    const id = nextId++;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { id, message, tone }],
    }));
    setTimeout(() => get().dismiss(id), 4000);
  },
  dismiss: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}));

/** Use anywhere: toast.success("Saved") */
export const toast = {
  success: (message: string) =>
    useToastStore.getState().push(message, "success"),
  info: (message: string) => useToastStore.getState().push(message, "info"),
  error: (message: string) => useToastStore.getState().push(message, "error"),
};
