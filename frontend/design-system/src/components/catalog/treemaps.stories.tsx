import type { Meta, StoryObj } from "@storybook/react";

import { Treemaps } from "./treemaps";

const meta = {
  title: "Catalog/Data/Treemaps",
  component: Treemaps,
  tags: ["autodocs"],
} satisfies Meta<typeof Treemaps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
