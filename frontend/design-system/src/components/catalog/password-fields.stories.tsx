import type { Meta, StoryObj } from "@storybook/react";

import { PasswordFields } from "../presets/password-fields";

const meta = {
  title: "Catalog/Data/Password fields",
  component: PasswordFields,
  tags: ["autodocs"],
} satisfies Meta<typeof PasswordFields>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NewPassword: Story = {
  args: { label: "Password", autoComplete: "new-password" },
};

export const SignIn: Story = {
  args: { label: "Password", autoComplete: "current-password" },
};

export const Disabled: Story = {
  args: { label: "Password", disabled: true },
};

export const Light: Story = {
  args: { label: "Password" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Password" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
