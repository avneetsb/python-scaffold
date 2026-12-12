import type { Meta, StoryObj } from "@storybook/react";

import { StickyFooters } from "./sticky-footers";

const meta = {
  title: "Catalog/Data/Sticky footers",
  component: StickyFooters,
  tags: ["autodocs"],
} satisfies Meta<typeof StickyFooters>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
