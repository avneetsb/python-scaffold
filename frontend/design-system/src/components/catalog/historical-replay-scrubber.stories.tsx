import type { Meta, StoryObj } from "@storybook/react";

import { SAMPLE_BACKTEST_RUN } from "../../finance/backtest";
import { HistoricalReplayScrubber } from "./historical-replay-scrubber";

const meta = {
  title: "Catalog/Data/Historical replay scrubber",
  component: HistoricalReplayScrubber,
  tags: ["autodocs"],
} satisfies Meta<typeof HistoricalReplayScrubber>;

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
