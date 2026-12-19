import type { Meta, StoryObj } from "@storybook/react";

import { EmailInputs } from "../presets/email-inputs";

const meta = {
  title: "Catalog/Data/Email inputs",
  component: EmailInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof EmailInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Email address" },
};

export const Disabled: Story = {
  args: { label: "Email address", disabled: true },
};

export const Light: Story = {
  args: { label: "Email address" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Email address" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
