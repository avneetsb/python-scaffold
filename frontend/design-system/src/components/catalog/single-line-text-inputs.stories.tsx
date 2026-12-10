import type { Meta, StoryObj } from "@storybook/react";

import { SingleLineTextInputs } from "./single-line-text-inputs";

const meta = {
  title: "Catalog/Components/Single-line text inputs",
  component: SingleLineTextInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof SingleLineTextInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
