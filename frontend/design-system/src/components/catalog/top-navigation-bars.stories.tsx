import type { Meta, StoryObj } from "@storybook/react";

import { TopNavigationBars } from "./top-navigation-bars";

const meta = {
  title: "Catalog/Components/Top navigation bars (navbars)",
  component: TopNavigationBars,
  tags: ["autodocs"],
} satisfies Meta<typeof TopNavigationBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
