import type { Meta, StoryObj } from "@storybook/react";

import { Badges } from "./badges";

const meta = {
  title: "Catalog/Data/Badges",
  component: Badges,
  tags: ["autodocs"],
} satisfies Meta<typeof Badges>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
