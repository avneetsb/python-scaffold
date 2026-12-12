import type { Meta, StoryObj } from "@storybook/react";

import { StatBlocks } from "./stat-blocks";

const meta = {
  title: "Catalog/Data/Stat blocks",
  component: StatBlocks,
  tags: ["autodocs"],
} satisfies Meta<typeof StatBlocks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
