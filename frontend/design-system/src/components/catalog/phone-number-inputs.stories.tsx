import type { Meta, StoryObj } from "@storybook/react";

import { PhoneNumberInputs } from "../presets/phone-number-inputs";

const meta = {
  title: "Catalog/Data/Phone number inputs",
  component: PhoneNumberInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof PhoneNumberInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Phone number" },
};

export const Disabled: Story = {
  args: { label: "Phone number", disabled: true },
};

export const Light: Story = {
  args: { label: "Phone number" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Phone number" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
