import type { Meta, StoryObj } from "@storybook/react";

import { MaskedInputs } from "./masked-inputs";

const meta = {
  title: "Catalog/Components/Masked inputs",
  component: MaskedInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof MaskedInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
