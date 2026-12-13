import type { Meta, StoryObj } from "@storybook/react";

import { sampleBars } from "../chart-plot";
import { MACDPane } from "./macd-pane";

const meta = {
  title: "Catalog/Data/MACD pane",
  component: MACDPane,
  tags: ["autodocs"],
} satisfies Meta<typeof MACDPane>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { bars: sampleBars(60) },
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
