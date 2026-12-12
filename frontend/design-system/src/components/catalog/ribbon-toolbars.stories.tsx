import type { Meta, StoryObj } from "@storybook/react";

import { RibbonToolbars } from "./ribbon-toolbars";

const meta = {
  title: "Catalog/Data/Ribbon toolbars",
  component: RibbonToolbars,
  tags: ["autodocs"],
} satisfies Meta<typeof RibbonToolbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
