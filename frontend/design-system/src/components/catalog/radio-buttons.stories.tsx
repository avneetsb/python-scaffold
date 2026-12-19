import type { Meta, StoryObj } from "@storybook/react";

import { RadioButtons } from "../presets/radio-buttons";

const meta = {
  title: "Catalog/Data/Radio buttons",
  component: RadioButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof RadioButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Billing period" },
};

export const Horizontal: Story = {
  args: { label: "Billing period", orientation: "horizontal" },
};

export const Empty: Story = {
  args: { label: "Billing period", options: [] },
};

export const Light: Story = {
  args: { label: "Billing period" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Billing period" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
