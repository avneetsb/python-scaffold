import type { Meta, StoryObj } from "@storybook/react";

import { Popovers } from "./popovers";

const meta = {
  title: "Catalog/Data/Popovers",
  component: Popovers,
  tags: ["autodocs"],
} satisfies Meta<typeof Popovers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
