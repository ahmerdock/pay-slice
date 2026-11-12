export const ROUTE_NAMES = {
  TABS: "(tabs)",
  HOME: "index",
  HELP_ME: "help-me",
  SETTINGS: "settings",
  HISTORY: "history",
} as const satisfies Record<string, string>;

export const PAGE_TITLES = {
  HOME: "Budget",
  HELP_ME: "Help Me",
  SETTINGS: "Settings",
  HISTORY: "Past months",
};

export const ROUTE_PATHS = {
  HISTORY: "/history",
} as const;
