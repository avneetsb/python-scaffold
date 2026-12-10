import type { Meta, StoryObj } from "@storybook/react";

import { Heatmaps } from "./heatmaps";

const meta = {
  title: "Catalog/Data/Heatmaps",
  component: Heatmaps,
  tags: ["autodocs"],
} satisfies Meta<typeof Heatmaps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
