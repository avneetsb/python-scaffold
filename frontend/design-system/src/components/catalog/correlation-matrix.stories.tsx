import type { Meta, StoryObj } from "@storybook/react";

import { CorrelationMatrix } from "./correlation-matrix";

const meta = {
  title: "Catalog/Data/Correlation matrix",
  component: CorrelationMatrix,
  tags: ["autodocs"],
} satisfies Meta<typeof CorrelationMatrix>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TwoInstruments: Story = {
  args: {
    labels: ["SPY", "TLT"],
    returns: [
      [120, -80, 45, 200],
      [-40, 30, -10, -60],
    ],
  },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
