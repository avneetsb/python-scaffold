import type { Meta, StoryObj } from "@storybook/react";

import { Pills } from "./pills";

const meta = {
  title: "Catalog/Data/Pills",
  component: Pills,
  tags: ["autodocs"],
} satisfies Meta<typeof Pills>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
