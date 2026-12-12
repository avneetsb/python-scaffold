// Pure coverage check for the homepage showcase (docs/specs/homepage-showcase.md). Given the runtime
// export names and the committed manifest, return every component export the manifest does not list.
// Kept free of imports so the negative case in the coverage test can feed it synthetic exports.

/** A runtime export is a React component when its name is capitalised and its value is a function
 * (function component) or an object with a $$typeof marker (forwardRef / memo). */
export function isComponentExport(name: string, value: unknown): boolean {
  if (!/^[A-Z]/.test(name)) return false;
  if (typeof value === "function") return true;
  return typeof value === "object" && value !== null && "$$typeof" in value;
}

/** The component export names that the manifest does not list, sorted. */
export function findMissingComponents(
  exported: Record<string, unknown>,
  manifest: readonly string[],
): string[] {
  const shown = new Set<string>(manifest);
  return Object.entries(exported)
    .filter(([name, value]) => isComponentExport(name, value) && !shown.has(name))
    .map(([name]) => name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}
