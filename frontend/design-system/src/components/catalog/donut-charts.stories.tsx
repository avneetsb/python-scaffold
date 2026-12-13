import type { Meta, StoryObj } from "@storybook/react";

import { DonutCharts } from "./donut-charts";

const meta = {
  title: "Catalog/Data/Donut charts",
  component: DonutCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof DonutCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};

export const Loading: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"], loading: true },
};

export const ErrorState: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"], error: "Data unavailable" },
};

export const Light: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
