import type { Meta, StoryObj } from "@storybook/react";

import { CollapsibleNavigationRails } from "./collapsible-navigation-rails";

const meta = {
  title: "Catalog/Components/Collapsible navigation rails",
  component: CollapsibleNavigationRails,
  tags: ["autodocs"],
} satisfies Meta<typeof CollapsibleNavigationRails>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
