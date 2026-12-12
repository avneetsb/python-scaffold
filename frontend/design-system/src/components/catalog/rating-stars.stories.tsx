import type { Meta, StoryObj } from "@storybook/react";

import { RatingStars } from "../presets/rating-stars";

const meta = {
  title: "Catalog/Data/Rating stars",
  component: RatingStars,
  tags: ["autodocs"],
} satisfies Meta<typeof RatingStars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Rating", defaultValue: 3 },
};

export const Disabled: Story = {
  args: { label: "Rating", defaultValue: 4, disabled: true },
};

export const Light: Story = {
  args: { label: "Rating", defaultValue: 3 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Rating", defaultValue: 3 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
