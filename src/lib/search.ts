/** Normalise une chaîne pour une recherche insensible à la casse et aux accents. */
export function normalizeForSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Vérifie si la requête correspond à au moins un des champs fournis. */
export function matchesSearch(
  query: string,
  ...fields: (string | undefined | null)[]
) {
  const trimmed = query.trim();
  if (!trimmed) return true;

  const normalizedQuery = normalizeForSearch(trimmed);
  return fields.some((field) =>
    normalizeForSearch(field ?? "").includes(normalizedQuery),
  );
}
