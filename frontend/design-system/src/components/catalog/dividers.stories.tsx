import type { Meta, StoryObj } from "@storybook/react";

import { Dividers } from "./dividers";

const meta = {
  title: "Catalog/Data/Dividers",
  component: Dividers,
  tags: ["autodocs"],
} satisfies Meta<typeof Dividers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
