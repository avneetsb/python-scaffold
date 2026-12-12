import type { Meta, StoryObj } from "@storybook/react";

import { TopNavigationBars } from "./top-navigation-bars";

const meta = {
  title: "Catalog/Data/Top navigation bars (navbars)",
  component: TopNavigationBars,
  tags: ["autodocs"],
} satisfies Meta<typeof TopNavigationBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
