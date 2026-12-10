import type { Meta, StoryObj } from "@storybook/react";

import { Watermarks } from "./watermarks";

const meta = {
  title: "Catalog/Components/Watermarks",
  component: Watermarks,
  tags: ["autodocs"],
} satisfies Meta<typeof Watermarks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
