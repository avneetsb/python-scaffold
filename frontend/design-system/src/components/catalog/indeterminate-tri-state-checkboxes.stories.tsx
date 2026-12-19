import type { Meta, StoryObj } from "@storybook/react";

import { IndeterminateTriStateCheckboxes } from "../presets/indeterminate-tri-state-checkboxes";

const meta = {
  title: "Catalog/Data/Indeterminate tri-state checkboxes",
  component: IndeterminateTriStateCheckboxes,
  tags: ["autodocs"],
} satisfies Meta<typeof IndeterminateTriStateCheckboxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Select all", items: ["Email", "SMS", "Push"] },
};

export const Disabled: Story = {
  args: { label: "Select all", items: ["Email", "SMS", "Push"], disabled: true },
};

export const Light: Story = {
  args: { label: "Select all", items: ["Email", "SMS", "Push"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Select all", items: ["Email", "SMS", "Push"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
