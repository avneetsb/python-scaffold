import type { Meta, StoryObj } from "@storybook/react";

import { RatingStars } from "./rating-stars";

const meta = {
  title: "Catalog/Components/Rating stars",
  component: RatingStars,
  tags: ["autodocs"],
} satisfies Meta<typeof RatingStars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
