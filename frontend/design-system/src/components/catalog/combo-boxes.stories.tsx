import type { Meta, StoryObj } from "@storybook/react";

import { ComboBoxes } from "../presets/combo-boxes";

const meta = {
  title: "Catalog/Data/Combo boxes",
  component: ComboBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof ComboBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "City", options: ["Berlin", "Bordeaux", "Boston", "Tokyo"] },
};

export const Light: Story = {
  args: { label: "City", options: ["Berlin", "Bordeaux", "Boston", "Tokyo"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "City", options: ["Berlin", "Bordeaux", "Boston", "Tokyo"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
