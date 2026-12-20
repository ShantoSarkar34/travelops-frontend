import { create } from "zustand";
import { initialNotifications } from "@/data/notifications";
import type { AppNotification } from "@/types/notification";

type NotificationState = {
  items: AppNotification[];
  markRead: (id: string) => void;
  markAllRead: () => void;
  toggleRead: (id: string) => void;
};

export const useNotificationStore = create<NotificationState>((set) => ({
  items: initialNotifications,
  markRead: (id) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      ),
    })),
  markAllRead: () =>
    set((state) => ({
      items: state.items.map((item) => ({ ...item, read: true })),
    })),
  toggleRead: (id) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, read: !item.read } : item,
      ),
    })),
}));
