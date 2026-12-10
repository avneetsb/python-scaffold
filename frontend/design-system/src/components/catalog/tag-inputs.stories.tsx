import type { Meta, StoryObj } from "@storybook/react";

import { TagInputs } from "./tag-inputs";

const meta = {
  title: "Catalog/Components/Tag inputs",
  component: TagInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof TagInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
