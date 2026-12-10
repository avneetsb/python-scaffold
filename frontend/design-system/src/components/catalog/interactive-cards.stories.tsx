import type { Meta, StoryObj } from "@storybook/react";

import { InteractiveCards } from "./interactive-cards";

const meta = {
  title: "Catalog/Components/Interactive cards",
  component: InteractiveCards,
  tags: ["autodocs"],
} satisfies Meta<typeof InteractiveCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
