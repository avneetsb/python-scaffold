import type { Meta, StoryObj } from "@storybook/react";

import { ScatterPlots } from "./scatter-plots";

const meta = {
  title: "Catalog/Data/Scatter plots",
  component: ScatterPlots,
  tags: ["autodocs"],
} satisfies Meta<typeof ScatterPlots>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
