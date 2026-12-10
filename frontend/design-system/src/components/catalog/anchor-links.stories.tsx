import type { Meta, StoryObj } from "@storybook/react";

import { AnchorLinks } from "./anchor-links";

const meta = {
  title: "Catalog/Components/Anchor links",
  component: AnchorLinks,
  tags: ["autodocs"],
} satisfies Meta<typeof AnchorLinks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
