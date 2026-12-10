import type { Meta, StoryObj } from "@storybook/react";

import { BoxPlots } from "./box-plots";

const meta = {
  title: "Catalog/Data/Box plots",
  component: BoxPlots,
  tags: ["autodocs"],
} satisfies Meta<typeof BoxPlots>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
