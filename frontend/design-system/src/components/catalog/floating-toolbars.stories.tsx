import type { Meta, StoryObj } from "@storybook/react";

import { FloatingToolbars } from "./floating-toolbars";

const meta = {
  title: "Catalog/Components/Floating toolbars",
  component: FloatingToolbars,
  tags: ["autodocs"],
} satisfies Meta<typeof FloatingToolbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
