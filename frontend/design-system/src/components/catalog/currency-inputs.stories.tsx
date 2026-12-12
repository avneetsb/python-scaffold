import type { Meta, StoryObj } from "@storybook/react";

import { CurrencyInputs } from "./currency-inputs";

const meta = {
  title: "Catalog/Data/Currency inputs",
  component: CurrencyInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof CurrencyInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
