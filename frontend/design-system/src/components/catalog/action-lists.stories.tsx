import type { Meta, StoryObj } from "@storybook/react";

import { ActionLists } from "./action-lists";

const meta = {
  title: "Catalog/Data/Action lists",
  component: ActionLists,
  tags: ["autodocs"],
} satisfies Meta<typeof ActionLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
