import type { Meta, StoryObj } from "@storybook/react";

import { RadioCards } from "../presets/radio-cards";

const meta = {
  title: "Catalog/Data/Radio cards",
  component: RadioCards,
  tags: ["autodocs"],
} satisfies Meta<typeof RadioCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Plan" },
};

export const Empty: Story = {
  args: { label: "Plan", options: [] },
};

export const Light: Story = {
  args: { label: "Plan" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Plan" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
