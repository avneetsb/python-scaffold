import type { Meta, StoryObj } from "@storybook/react";

import { NumericSteppers } from "../presets/numeric-steppers";

const meta = {
  title: "Catalog/Data/Numeric steppers",
  component: NumericSteppers,
  tags: ["autodocs"],
} satisfies Meta<typeof NumericSteppers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Quantity", defaultValue: 1, min: 0, max: 99 },
};

export const Light: Story = {
  args: { label: "Quantity", defaultValue: 1, min: 0, max: 99 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Quantity", defaultValue: 1, min: 0, max: 99 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
