import type { Meta, StoryObj } from "@storybook/react";

import { VerticalTabs } from "./vertical-tabs";

const meta = {
  title: "Catalog/Components/Vertical tabs",
  component: VerticalTabs,
  tags: ["autodocs"],
} satisfies Meta<typeof VerticalTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
