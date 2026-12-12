import type { Meta, StoryObj } from "@storybook/react";

import { RatingStars } from "./rating-stars";

const meta = {
  title: "Catalog/Data/Rating stars",
  component: RatingStars,
  tags: ["autodocs"],
} satisfies Meta<typeof RatingStars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
