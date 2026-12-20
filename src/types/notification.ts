export type NotificationType =
  | "document"
  | "deadline"
  | "access"
  | "task"
  | "system";

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  /** Static label so server and client render identically. */
  time: string;
  read: boolean;
};
