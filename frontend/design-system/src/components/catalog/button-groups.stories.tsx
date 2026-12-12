import type { Meta, StoryObj } from "@storybook/react";

import { ButtonGroups } from "./button-groups";

const meta = {
  title: "Catalog/Data/Button groups",
  component: ButtonGroups,
  tags: ["autodocs"],
} satisfies Meta<typeof ButtonGroups>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
