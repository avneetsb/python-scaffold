import type { Meta, StoryObj } from "@storybook/react";

import { BottomNavigationBars } from "./bottom-navigation-bars";

const meta = {
  title: "Catalog/Components/Bottom navigation bars",
  component: BottomNavigationBars,
  tags: ["autodocs"],
} satisfies Meta<typeof BottomNavigationBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
