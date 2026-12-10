import type { Meta, StoryObj } from "@storybook/react";

import { EmailInputs } from "./email-inputs";

const meta = {
  title: "Catalog/Components/Email inputs",
  component: EmailInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof EmailInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
