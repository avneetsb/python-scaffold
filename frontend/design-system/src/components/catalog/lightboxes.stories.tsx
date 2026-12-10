import type { Meta, StoryObj } from "@storybook/react";

import { Lightboxes } from "./lightboxes";

const meta = {
  title: "Catalog/Components/Lightboxes",
  component: Lightboxes,
  tags: ["autodocs"],
} satisfies Meta<typeof Lightboxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
