import type { Meta, StoryObj } from "@storybook/react";

import { PasswordFields } from "./password-fields";

const meta = {
  title: "Catalog/Data/Password fields",
  component: PasswordFields,
  tags: ["autodocs"],
} satisfies Meta<typeof PasswordFields>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
