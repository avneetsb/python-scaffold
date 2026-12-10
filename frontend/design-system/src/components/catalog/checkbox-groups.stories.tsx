import type { Meta, StoryObj } from "@storybook/react";

import { CheckboxGroups } from "./checkbox-groups";

const meta = {
  title: "Catalog/Components/Checkbox groups",
  component: CheckboxGroups,
  tags: ["autodocs"],
} satisfies Meta<typeof CheckboxGroups>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
