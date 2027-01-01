const EXTENSIONS = ['avif', 'webp', 'png', 'jpg', 'jpeg'];

/** Picks `<repo>.<ext>` out of an `import.meta.glob` result, preferring the lighter formats. */
export function resolveProjectImage<T>(repo: string, modules: Record<string, T>): T | undefined {
  const byName = new Map(
    Object.entries(modules).map(([path, module]) => [path.slice(path.lastIndexOf('/') + 1).toLowerCase(), module]),
  );
  for (const extension of EXTENSIONS) {
    const match = byName.get(`${repo.toLowerCase()}.${extension}`);
    if (match !== undefined) return match;
  }
  return undefined;
}
