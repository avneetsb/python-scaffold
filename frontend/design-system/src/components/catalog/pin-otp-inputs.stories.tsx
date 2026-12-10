import type { Meta, StoryObj } from "@storybook/react";

import { PINOTPInputs } from "./pin-otp-inputs";

const meta = {
  title: "Catalog/Components/PIN/OTP inputs",
  component: PINOTPInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof PINOTPInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
