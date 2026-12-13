import type { Meta, StoryObj } from "@storybook/react";

import { SAMPLE_TRADES, type Trade } from "../../finance/tradebook";
import { TradebookBlotter } from "./tradebook-blotter";

const meta = {
  title: "Catalog/Data/Tradebook blotter (virtualized)",
  component: TradebookBlotter,
  tags: ["autodocs"],
} satisfies Meta<typeof TradebookBlotter>;

export default meta;

type Story = StoryObj<typeof meta>;

const manyTrades = (count: number): Trade[] =>
  Array.from({ length: count }, (_, i) => ({
    ...(SAMPLE_TRADES[0] as Trade),
    id: `T-${i + 1}`,
    symbol: `SYM${i % 7}`,
    side: i % 2 === 0 ? "buy" : "sell",
    pnlMinor: i % 3 === 0 ? null : BigInt(i * 25 - 500),
  }));

export const Default: Story = {};

export const Virtualized: Story = {
  args: { trades: manyTrades(1000), viewportHeight: 264 },
};

export const Empty: Story = {
  args: { trades: [] },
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
