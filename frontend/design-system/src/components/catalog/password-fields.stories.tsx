import type { Meta, StoryObj } from "@storybook/react";

import { PasswordFields } from "./password-fields";

const meta = {
  title: "Catalog/Components/Password fields",
  component: PasswordFields,
  tags: ["autodocs"],
} satisfies Meta<typeof PasswordFields>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
