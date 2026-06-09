export function generateId(): string {
  return `${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
}

export function formatAmount(millilitres: number): string {
  return (millilitres / 1000).toFixed(2);
}
