import type { Meta, StoryObj } from "@storybook/react";

import { SAMPLE_BACKTEST_RUN } from "../../finance/backtest";
import { StrategyVsBenchmarkEquity } from "./strategy-vs-benchmark-equity";

const meta = {
  title: "Catalog/Data/Strategy vs benchmark equity",
  component: StrategyVsBenchmarkEquity,
  tags: ["autodocs"],
} satisfies Meta<typeof StrategyVsBenchmarkEquity>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { run: SAMPLE_BACKTEST_RUN },
};

export const Empty: Story = {};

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
