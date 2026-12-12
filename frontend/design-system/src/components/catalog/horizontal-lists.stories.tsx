import type { Meta, StoryObj } from "@storybook/react";

import { HorizontalLists } from "./horizontal-lists";

const meta = {
  title: "Catalog/Data/Horizontal lists",
  component: HorizontalLists,
  tags: ["autodocs"],
} satisfies Meta<typeof HorizontalLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
