export interface OrderLevel {
  price: number;
  size: number;
}

/** Cumulative size from the best price outward for one side of the book; non-finite sizes count as zero. */
export function cumulativeDepth(
  levels: readonly OrderLevel[],
): { price: number; size: number; total: number }[] {
  let total = 0;
  return levels.map((l) => {
    const size = Number.isFinite(l.size) && l.size > 0 ? l.size : 0;
    total += size;
    return { price: l.price, size, total };
  });
}

export interface OrderBooksProps {
  bids?: readonly OrderLevel[];
  asks?: readonly OrderLevel[];
  label?: string;
}

/** OrderBooks: bids and asks with cumulative depth at each price, so the size available to a trade is visible (ADR-0014). */
export function OrderBooks({
  bids = [
    { price: 99.5, size: 4 },
    { price: 99, size: 6 },
  ],
  asks = [
    { price: 100, size: 3 },
    { price: 100.5, size: 5 },
  ],
  label = "Order book",
}: OrderBooksProps) {
  const b = cumulativeDepth(bids);
  const a = cumulativeDepth(asks);
  return (
    <div aria-label={label}>
      <ul aria-label="Bids">
        {b.map((l) => (
          <li key={l.price} data-total={l.total}>
            {l.price} × {l.size} (total {l.total})
          </li>
        ))}
      </ul>
      <ul aria-label="Asks">
        {a.map((l) => (
          <li key={l.price} data-total={l.total}>
            {l.price} × {l.size} (total {l.total})
          </li>
        ))}
      </ul>
    </div>
  );
}
