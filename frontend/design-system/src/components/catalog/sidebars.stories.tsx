import type { Meta, StoryObj } from "@storybook/react";

import { Sidebars } from "./sidebars";

const meta = {
  title: "Catalog/Data/Sidebars",
  component: Sidebars,
  tags: ["autodocs"],
} satisfies Meta<typeof Sidebars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
