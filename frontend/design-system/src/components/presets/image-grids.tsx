import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "igrid";
const CONTAINER_CSS = [
  "[data-igrid-root] ul { display: grid; gap: 8px; list-style: none; margin: 0; padding: 0; grid-template-columns: repeat(2, minmax(0, 1fr)); }",
  "[data-igrid-root] img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-igrid-root] ul { grid-template-columns: repeat(var(--image-columns, 3), minmax(0, 1fr)); }",
  ),
].join("\n");

/** Column count kept between 1 and 6, rounding fractions; a non-finite value is 3. */
export function gridColumns(columns: number): number {
  if (!Number.isFinite(columns)) return 3;
  return Math.min(6, Math.max(1, Math.round(columns)));
}

/** A solid-colour placeholder picture as a data URI, so samples need no network or asset files. */
export function placeholderSrc(color: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'><rect width='4' height='3' fill='${color}'/></svg>`;
}

export interface ImageGridsProps {
  images?: ReadonlyArray<{ src: string; alt: string }>;
  columns?: number;
  loading?: boolean;
  error?: string;
}

/**
 * ImageGrids: a grid of pictures. Every picture has an alt text (WCAG 1.1.1); an empty alt marks a picture as decorative.
 * Two columns on narrow containers and the requested count (bounded by gridColumns) from 640 CSS pixels (ADR-0014).
 */
export function ImageGrids({
  images = [
    { src: placeholderSrc("steelblue"), alt: "Blue sample picture" },
    { src: placeholderSrc("seagreen"), alt: "Green sample picture" },
  ],
  columns = 3,
  loading = false,
  error,
}: ImageGridsProps) {
  const count = gridColumns(columns);
  return (
    <div
      data-igrid-root
      data-columns={count}
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      {error ? (
        <p role="alert">{error}</p>
      ) : loading ? (
        <p role="status" aria-live="polite">
          Loading pictures
        </p>
      ) : images.length === 0 ? (
        <p>No pictures yet.</p>
      ) : (
        <ul aria-label="Pictures" style={{ ["--image-columns" as string]: count }}>
          {images.map((image, index) => (
            <li key={`${index}-${image.alt}`}>
              <img src={image.src} alt={image.alt} loading="lazy" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
