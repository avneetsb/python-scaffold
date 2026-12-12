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
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
