import type { Meta, StoryObj } from "@storybook/react";

import { sampleBars } from "../chart-plot";
import { RSIPane } from "./rsi-pane";

const meta = {
  title: "Catalog/Data/RSI pane",
  component: RSIPane,
  tags: ["autodocs"],
} satisfies Meta<typeof RSIPane>;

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
