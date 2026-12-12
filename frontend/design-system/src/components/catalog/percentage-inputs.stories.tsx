import type { Meta, StoryObj } from "@storybook/react";

import { PercentageInputs } from "../presets/percentage-inputs";

const meta = {
  title: "Catalog/Data/Percentage inputs",
  component: PercentageInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof PercentageInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Discount: Story = {
  args: { label: "Discount", defaultValue: 15 },
};

export const Disabled: Story = {
  args: { label: "Discount", disabled: true },
};

export const Light: Story = {
  args: { label: "Discount" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Discount" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
