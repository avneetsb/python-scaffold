import type { Meta, StoryObj } from "@storybook/react";

import { MultiSelectDropdowns } from "../presets/multi-select-dropdowns";

const meta = {
  title: "Catalog/Data/Multi-select dropdowns",
  component: MultiSelectDropdowns,
  tags: ["autodocs"],
} satisfies Meta<typeof MultiSelectDropdowns>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Channels", options: ["Email", "SMS", "Push"], initial: ["Email"] },
};

export const Empty: Story = {
  args: { label: "Channels", options: [] },
};

export const Light: Story = {
  args: { label: "Channels", options: ["Email", "SMS", "Push"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Channels", options: ["Email", "SMS", "Push"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
