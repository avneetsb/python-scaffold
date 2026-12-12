import type { Meta, StoryObj } from "@storybook/react";

import { EmailInputs } from "./email-inputs";

const meta = {
  title: "Catalog/Data/Email inputs",
  component: EmailInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof EmailInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
