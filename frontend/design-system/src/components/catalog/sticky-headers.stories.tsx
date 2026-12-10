import type { Meta, StoryObj } from "@storybook/react";

import { StickyHeaders } from "./sticky-headers";

const meta = {
  title: "Catalog/Components/Sticky headers",
  component: StickyHeaders,
  tags: ["autodocs"],
} satisfies Meta<typeof StickyHeaders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
