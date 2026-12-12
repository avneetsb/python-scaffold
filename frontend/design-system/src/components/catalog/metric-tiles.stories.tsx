import type { Meta, StoryObj } from "@storybook/react";

import { MetricTiles } from "./metric-tiles";

const meta = {
  title: "Catalog/Data/Metric tiles",
  component: MetricTiles,
  tags: ["autodocs"],
} satisfies Meta<typeof MetricTiles>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
