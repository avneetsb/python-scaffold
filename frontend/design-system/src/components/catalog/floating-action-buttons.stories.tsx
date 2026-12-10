import type { Meta, StoryObj } from "@storybook/react";

import { FloatingActionButtons } from "./floating-action-buttons";

const meta = {
  title: "Catalog/Components/Floating Action Buttons (FAB)",
  component: FloatingActionButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof FloatingActionButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
