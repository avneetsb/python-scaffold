import type { Meta, StoryObj } from "@storybook/react";

import { MarkdownEditors } from "./markdown-editors";

const meta = {
  title: "Catalog/Components/Markdown editors",
  component: MarkdownEditors,
  tags: ["autodocs"],
} satisfies Meta<typeof MarkdownEditors>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
