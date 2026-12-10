import type { Meta, StoryObj } from "@storybook/react";

import { FormSections } from "./form-sections";

const meta = {
  title: "Catalog/Components/Form sections",
  component: FormSections,
  tags: ["autodocs"],
} satisfies Meta<typeof FormSections>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
