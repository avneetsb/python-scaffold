import type { Meta, StoryObj } from "@storybook/react";

import { HorizontalTabs } from "./horizontal-tabs";

const meta = {
  title: "Catalog/Components/Horizontal tabs",
  component: HorizontalTabs,
  tags: ["autodocs"],
} satisfies Meta<typeof HorizontalTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
