import type { Meta, StoryObj } from "@storybook/react";

import { WaterfallCharts } from "./waterfall-charts";

const meta = {
  title: "Catalog/Data/Waterfall charts",
  component: WaterfallCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof WaterfallCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [120, -30, 45, -10], labels: ["Open", "Sales", "Refunds", "Fees"] },
};

export const Empty: Story = {};

export const Loading: Story = {
  args: { ...Default.args, loading: true },
};

export const ErrorState: Story = {
  args: { ...Default.args, error: "Data unavailable" },
};

export const Light: Story = {
  args: { ...Default.args },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { ...Default.args },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
