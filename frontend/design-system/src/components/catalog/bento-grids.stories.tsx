import type { Meta, StoryObj } from "@storybook/react";

import { BentoGrids } from "./bento-grids";

const meta = {
  title: "Catalog/Data/Bento grids",
  component: BentoGrids,
  tags: ["autodocs"],
} satisfies Meta<typeof BentoGrids>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
