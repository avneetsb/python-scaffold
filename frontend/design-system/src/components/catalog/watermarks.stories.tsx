import type { Meta, StoryObj } from "@storybook/react";

import { Watermarks } from "./watermarks";

const meta = {
  title: "Catalog/Data/Watermarks",
  component: Watermarks,
  tags: ["autodocs"],
} satisfies Meta<typeof Watermarks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
