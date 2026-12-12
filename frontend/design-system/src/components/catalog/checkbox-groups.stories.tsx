import type { Meta, StoryObj } from "@storybook/react";

import { CheckboxGroups } from "./checkbox-groups";

const meta = {
  title: "Catalog/Data/Checkbox groups",
  component: CheckboxGroups,
  tags: ["autodocs"],
} satisfies Meta<typeof CheckboxGroups>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
