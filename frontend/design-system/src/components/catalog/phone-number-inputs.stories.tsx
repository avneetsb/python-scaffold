import type { Meta, StoryObj } from "@storybook/react";

import { PhoneNumberInputs } from "./phone-number-inputs";

const meta = {
  title: "Catalog/Components/Phone number inputs",
  component: PhoneNumberInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof PhoneNumberInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
