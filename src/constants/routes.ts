export const ROUTE_NAMES = {
  TABS: "(tabs)",
  HOME: "index",
  SUPPORT: "support",
  SETTINGS: "settings",
  HISTORY: "history",
  BACKUP: "backup",
} as const satisfies Record<string, string>;

export const PAGE_TITLES = {
  HOME: "Budget",
  SUPPORT: "Support",
  SETTINGS: "Settings",
  HISTORY: "Past months",
  BACKUP: "Backup",
};

export const ROUTE_PATHS = {
  HISTORY: "/history",
  BACKUP: "/backup",
} as const;
