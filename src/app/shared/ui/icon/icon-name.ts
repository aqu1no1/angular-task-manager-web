export const ICON_NAMES = [
  'list',
  'archive',
  'unarchive',
  'plus',
  'search',
  'calendar',
  'check',
  'close',
  'edit',
  'trash',
  'alert',
  'info',
  'arrow-left',
  'more',
  'lock',
  'retry',
  'home',
  'globe',
  'clock',
] as const;

export type IconName = (typeof ICON_NAMES)[number];
