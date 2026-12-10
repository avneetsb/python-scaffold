import type { Meta, StoryObj } from "@storybook/react";

import { URLInputs } from "./url-inputs";

const meta = {
  title: "Catalog/Components/URL inputs",
  component: URLInputs,
  tags: ["autodocs"],
} satisfies Meta<typeof URLInputs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
