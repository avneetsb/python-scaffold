import { Rating } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "rating";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-rating-root] button { min-width: 44px; min-height: 44px; }",
);

export interface RatingStarsProps {
  value?: number;
  defaultValue?: number;
  max?: number;
  disabled?: boolean;
  onChange?: (value: number) => void;
  label?: string;
}

/** RatingStars: a whole-star rating the reader can set; the chosen value is reported (kernel control, ADR-0014). */
export function RatingStars({
  value,
  defaultValue = 0,
  max = 5,
  disabled = false,
  onChange,
  label = "Rating",
}: RatingStarsProps) {
  return (
    <div data-rating-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <Rating
        value={value}
        defaultValue={defaultValue}
        max={max}
        disabled={disabled}
        onChange={onChange}
        label={label}
      />
    </div>
  );
}
