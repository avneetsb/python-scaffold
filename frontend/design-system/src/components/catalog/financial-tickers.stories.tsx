import type { Meta, StoryObj } from "@storybook/react";

import { FinancialTickers } from "./financial-tickers";

const meta = {
  title: "Catalog/Data/Financial tickers",
  component: FinancialTickers,
  tags: ["autodocs"],
} satisfies Meta<typeof FinancialTickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    items: [
      { symbol: "ACME", price: 102.5, previousClose: 100 },
      { symbol: "GLOBEX", price: 90.25, previousClose: 100 },
      { symbol: "INITECH", price: 15, previousClose: 15 },
    ],
  },
};

export const Empty: Story = {
  args: { items: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Quotes unavailable" },
};

export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
