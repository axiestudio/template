export function valueOr(value, replacement) {
  if (value === undefined) return replacement;
  return value;
}

export function valueOrNull(value, replacement) {
  if (value === null) return replacement;
  return value;
}

export function valueOrAbsent(value, replacement) {
  if (value === undefined) return replacement;
  if (value === null) return replacement;
  return value;
}
