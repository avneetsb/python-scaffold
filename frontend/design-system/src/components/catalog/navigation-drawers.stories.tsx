import type { Meta, StoryObj } from "@storybook/react";

import { NavigationDrawers } from "./navigation-drawers";

const meta = {
  title: "Catalog/Data/Navigation drawers",
  component: NavigationDrawers,
  tags: ["autodocs"],
} satisfies Meta<typeof NavigationDrawers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
