import type { Meta, StoryObj } from "@storybook/react";

import { PINOTPInputs } from "./pin-otp-inputs";

const meta = {
  title: "Catalog/Forms/PIN/OTP inputs",
  component: PINOTPInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof PINOTPInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { length: 6, value: "482" } };
export const Complete: Story = { args: { length: 4, value: "1234" } };
