import type { Meta, StoryObj } from "@storybook/react";

import { SpreadChart } from "./spread-chart";

const meta = {
  title: "Catalog/Data/Spread chart",
  component: SpreadChart,
  tags: ["autodocs"],
} satisfies Meta<typeof SpreadChart>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TooFewBars: Story = {
  args: { a: [10000], b: [5000] },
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
