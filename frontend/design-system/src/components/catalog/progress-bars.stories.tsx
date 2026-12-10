import type { Meta, StoryObj } from "@storybook/react";

import { ProgressBars } from "./progress-bars";

const meta = {
  title: "Catalog/Components/Progress bars",
  component: ProgressBars,
  tags: ["autodocs"],
} satisfies Meta<typeof ProgressBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
