import type { Meta, StoryObj } from "@storybook/react";

import { ViolinPlots } from "./violin-plots";

const meta = {
  title: "Catalog/Data/Violin plots",
  component: ViolinPlots,
  tags: ["autodocs"],
} satisfies Meta<typeof ViolinPlots>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
