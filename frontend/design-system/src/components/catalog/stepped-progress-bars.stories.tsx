import type { Meta, StoryObj } from "@storybook/react";

import { SteppedProgressBars } from "./stepped-progress-bars";

const meta = {
  title: "Catalog/Components/Stepped progress bars",
  component: SteppedProgressBars,
  tags: ["autodocs"],
} satisfies Meta<typeof SteppedProgressBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
