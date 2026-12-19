import type { Meta, StoryObj } from "@storybook/react";

import { PINOTPInputs } from "../presets/pin-otp-inputs";

const meta = {
  title: "Catalog/Data/PIN/OTP inputs",
  component: PINOTPInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof PINOTPInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const SixDigits: Story = {
  args: { label: "Verification code", length: 6 },
};

export const FourDigits: Story = {
  args: { label: "PIN", length: 4 },
};

export const Light: Story = {
  args: { label: "Verification code", length: 6 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Verification code", length: 6 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
