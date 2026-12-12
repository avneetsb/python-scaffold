import type { Meta, StoryObj } from "@storybook/react";

import { Chips } from "./chips";

const meta = {
  title: "Catalog/Data/Chips",
  component: Chips,
  tags: ["autodocs"],
} satisfies Meta<typeof Chips>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
