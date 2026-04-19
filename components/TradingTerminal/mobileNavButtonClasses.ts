/**
 * Tailwind class fragments for the mobile top bar nav buttons
 * (Trade / Portfolio / Notifications) in TradingTerminal.
 */
export const TT_MOBILE_NAV_BASE_BTN = `
  group
  p-2 rounded-lg
  transition-all duration-200
  active:scale-95
`;

export const TT_MOBILE_NAV_ACTIVE_BTN = `
  text-primary dark:text-primary-outline
  bg-primary/10 dark:bg-primary-outline/15
  ring-1 ring-primary/25 dark:ring-primary-outline/30
  shadow-[0_0_6px_rgba(3,89,74,0.15)]
  dark:shadow-[0_0_10px_rgba(100,241,187,0.25)]
`;

export const TT_MOBILE_NAV_IDLE_BTN = `
  text-gray-500 dark:text-gray-400
  hover:text-primary
  hover:bg-primary/10 dark:hover:bg-primary/15
`;
