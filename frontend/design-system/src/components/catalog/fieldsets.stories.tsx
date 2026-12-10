import type { Meta, StoryObj } from "@storybook/react";

import { Fieldsets } from "./fieldsets";

const meta = {
  title: "Catalog/Components/Fieldsets",
  component: Fieldsets,
  tags: ["autodocs"],
} satisfies Meta<typeof Fieldsets>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
