import type { Meta, StoryObj } from "@storybook/react";

import { Chips } from "./chips";

const meta = {
  title: "Catalog/Data/Chips",
  component: Chips,
  tags: ["autodocs"],
} satisfies Meta<typeof Chips>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Open", "Assigned to me", "High priority"] },
};

export const Empty: Story = {
  args: { items: [] },
};

export const Disabled: Story = {
  args: { items: ["Open", "Urgent"], disabled: true },
};

export const Light: Story = {
  args: { items: ["Open", "Assigned to me", "High priority"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { items: ["Open", "Assigned to me", "High priority"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
