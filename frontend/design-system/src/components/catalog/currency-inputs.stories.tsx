import type { Meta, StoryObj } from "@storybook/react";

import { CurrencyInputs } from "../presets/currency-inputs";

const meta = {
  title: "Catalog/Data/Currency inputs",
  component: CurrencyInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof CurrencyInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const UsDollars: Story = {
  args: { label: "Amount", currency: "USD", defaultValue: 1250.75 },
};

export const Euros: Story = {
  args: { label: "Amount", currency: "EUR", defaultValue: 980 },
};

export const Light: Story = {
  args: { label: "Amount", currency: "USD" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Amount", currency: "USD" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
