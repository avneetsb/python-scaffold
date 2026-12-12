import type { Meta, StoryObj } from "@storybook/react";

import { PhoneNumberInputs } from "./phone-number-inputs";

const meta = {
  title: "Catalog/Data/Phone number inputs",
  component: PhoneNumberInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof PhoneNumberInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
