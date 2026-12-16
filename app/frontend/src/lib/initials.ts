export function initialsOf(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  return parts
    .map((part) => {
      const first = part[0];
      if (!first) {
        throw new Error("Account name is empty.");
      }
      return first.toUpperCase();
    })
    .join("");
}
