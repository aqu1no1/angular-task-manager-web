export function moveMenuFocus(event: KeyboardEvent, items: HTMLElement[]): boolean {
  if (items.length === 0) return false;
  const index = items.indexOf(event.target as HTMLElement);
  const target: Record<string, number> = {
    ArrowDown: (index + 1) % items.length,
    ArrowUp: (index - 1 + items.length) % items.length,
    Home: 0,
    End: items.length - 1,
  };
  const next = target[event.key];
  if (next === undefined) return false;

  event.preventDefault();
  items[next].focus();
  return true;
}
