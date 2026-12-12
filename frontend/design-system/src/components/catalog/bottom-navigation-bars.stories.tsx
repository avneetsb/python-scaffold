import type { Meta, StoryObj } from "@storybook/react";

import { BottomNavigationBars } from "./bottom-navigation-bars";

const meta = {
  title: "Catalog/Data/Bottom navigation bars",
  component: BottomNavigationBars,
  tags: ["autodocs"],
} satisfies Meta<typeof BottomNavigationBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
