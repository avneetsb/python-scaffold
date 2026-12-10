import type { Meta, StoryObj } from "@storybook/react";

import { RichTextEditors } from "./rich-text-editors";

const meta = {
  title: "Catalog/Components/Rich text editors (WYSIWYG)",
  component: RichTextEditors,
  tags: ["autodocs"],
} satisfies Meta<typeof RichTextEditors>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
