import type { Meta, StoryObj } from "@storybook/react";

import { Tooltips } from "./tooltips";

const meta = {
  title: "Catalog/Data/Tooltips",
  component: Tooltips,
  tags: ["autodocs"],
} satisfies Meta<typeof Tooltips>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
