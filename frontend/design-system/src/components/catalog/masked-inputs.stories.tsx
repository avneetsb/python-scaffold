import type { Meta, StoryObj } from "@storybook/react";

import { MaskedInputs } from "../presets/masked-inputs";

const meta = {
  title: "Catalog/Data/Masked inputs",
  component: MaskedInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof MaskedInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  args: { label: "Phone", mask: "(999) 999-9999" },
};

export const DateOfBirth: Story = {
  args: { label: "Date of birth", mask: "99/99/9999" },
};

export const Light: Story = {
  args: { label: "Phone", mask: "(999) 999-9999" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Phone", mask: "(999) 999-9999" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
