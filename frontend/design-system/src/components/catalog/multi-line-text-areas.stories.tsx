import type { Meta, StoryObj } from "@storybook/react";

import { MultiLineTextAreas } from "./multi-line-text-areas";

const meta = {
  title: "Catalog/Data/Multi-line text areas",
  component: MultiLineTextAreas,
  tags: ["autodocs"],
} satisfies Meta<typeof MultiLineTextAreas>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
