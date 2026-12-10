import type { Meta, StoryObj } from "@storybook/react";

import { ScrollableTabs } from "./scrollable-tabs";

const meta = {
  title: "Catalog/Components/Scrollable tabs",
  component: ScrollableTabs,
  tags: ["autodocs"],
} satisfies Meta<typeof ScrollableTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
