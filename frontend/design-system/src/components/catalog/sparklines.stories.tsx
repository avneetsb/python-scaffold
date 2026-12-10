import type { Meta, StoryObj } from "@storybook/react";

import { Sparklines } from "./sparklines";

const meta = {
  title: "Catalog/Data/Sparklines",
  component: Sparklines,
  tags: ["autodocs"],
} satisfies Meta<typeof Sparklines>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
