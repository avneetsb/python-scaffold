import type { Meta, StoryObj } from "@storybook/react";

import { StickyFooters } from "./sticky-footers";

const meta = {
  title: "Catalog/Components/Sticky footers",
  component: StickyFooters,
  tags: ["autodocs"],
} satisfies Meta<typeof StickyFooters>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
