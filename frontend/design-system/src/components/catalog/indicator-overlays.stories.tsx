import type { Meta, StoryObj } from "@storybook/react";

import { sampleBars } from "../chart-plot";
import { IndicatorOverlays } from "./indicator-overlays";

const meta = {
  title: "Catalog/Data/Indicator overlays (SMA, EMA, Bollinger, VWAP)",
  component: IndicatorOverlays,
  tags: ["autodocs"],
} satisfies Meta<typeof IndicatorOverlays>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { bars: sampleBars(40) },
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
