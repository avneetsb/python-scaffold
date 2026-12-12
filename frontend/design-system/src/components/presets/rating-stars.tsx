import { Rating } from "../kernels/controls";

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
    <Rating
      value={value}
      defaultValue={defaultValue}
      max={max}
      disabled={disabled}
      onChange={onChange}
      label={label}
    />
  );
}
