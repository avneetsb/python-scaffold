import type { Meta, StoryObj } from "@storybook/react";

import { CodeEditors } from "./code-editors";

const meta = {
  title: "Catalog/Components/Code editors",
  component: CodeEditors,
  tags: ["autodocs"],
} satisfies Meta<typeof CodeEditors>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
