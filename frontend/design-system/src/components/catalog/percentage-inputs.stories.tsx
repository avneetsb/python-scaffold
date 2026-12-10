import type { Meta, StoryObj } from "@storybook/react";

import { PercentageInputs } from "./percentage-inputs";

const meta = {
  title: "Catalog/Components/Percentage inputs",
  component: PercentageInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof PercentageInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
