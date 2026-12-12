import type { Meta, StoryObj } from "@storybook/react";

import { HorizontalRules } from "./horizontal-rules";

const meta = {
  title: "Catalog/Data/Horizontal rules",
  component: HorizontalRules,
  tags: ["autodocs"],
} satisfies Meta<typeof HorizontalRules>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
