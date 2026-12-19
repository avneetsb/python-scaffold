import type { Meta, StoryObj } from "@storybook/react";

import { sampleBars } from "../chart-plot";
import { CrosshairOHLCReadout } from "./crosshair-ohlc-readout";

const meta = {
  title: "Catalog/Data/Crosshair OHLC readout",
  component: CrosshairOHLCReadout,
  tags: ["autodocs"],
} satisfies Meta<typeof CrosshairOHLCReadout>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { bars: sampleBars(12) },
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
