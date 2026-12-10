import type { Meta, StoryObj } from "@storybook/react";

import { RichTooltips } from "./rich-tooltips";

const meta = {
  title: "Catalog/Components/Rich tooltips",
  component: RichTooltips,
  tags: ["autodocs"],
} satisfies Meta<typeof RichTooltips>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
