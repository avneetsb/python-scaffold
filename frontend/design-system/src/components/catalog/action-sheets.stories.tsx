import type { Meta, StoryObj } from "@storybook/react";

import { ActionSheets } from "./action-sheets";

const meta = {
  title: "Catalog/Data/Action sheets",
  component: ActionSheets,
  tags: ["autodocs"],
} satisfies Meta<typeof ActionSheets>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
