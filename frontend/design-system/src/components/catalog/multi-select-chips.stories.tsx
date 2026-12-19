import type { Meta, StoryObj } from "@storybook/react";

import { MultiSelectChips } from "../presets/multi-select-chips";

const meta = {
  title: "Catalog/Data/Multi-select chips",
  component: MultiSelectChips,
  tags: ["autodocs"],
} satisfies Meta<typeof MultiSelectChips>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Labels", options: ["Urgent", "Billing", "Bug"], initial: ["Billing"] },
};

export const Empty: Story = {
  args: { label: "Labels", options: [] },
};

export const Light: Story = {
  args: { label: "Labels", options: ["Urgent", "Billing", "Bug"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Labels", options: ["Urgent", "Billing", "Bug"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
