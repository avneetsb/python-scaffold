import type { Meta, StoryObj } from "@storybook/react";

import { NumericSteppers } from "./numeric-steppers";

const meta = {
  title: "Catalog/Components/Numeric steppers",
  component: NumericSteppers,
  tags: ["autodocs"],
} satisfies Meta<typeof NumericSteppers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
