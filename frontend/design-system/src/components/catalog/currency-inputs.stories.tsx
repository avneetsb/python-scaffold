import type { Meta, StoryObj } from "@storybook/react";

import { CurrencyInputs } from "./currency-inputs";

const meta = {
  title: "Catalog/Components/Currency inputs",
  component: CurrencyInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof CurrencyInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
