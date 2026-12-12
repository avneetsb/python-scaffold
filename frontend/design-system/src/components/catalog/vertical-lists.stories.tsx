import type { Meta, StoryObj } from "@storybook/react";

import { VerticalLists } from "./vertical-lists";

const meta = {
  title: "Catalog/Data/Vertical lists",
  component: VerticalLists,
  tags: ["autodocs"],
} satisfies Meta<typeof VerticalLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
