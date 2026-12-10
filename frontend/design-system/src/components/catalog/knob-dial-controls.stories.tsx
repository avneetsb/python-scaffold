import type { Meta, StoryObj } from "@storybook/react";

import { KnobDialControls } from "./knob-dial-controls";

const meta = {
  title: "Catalog/Components/Knob/Dial controls",
  component: KnobDialControls,
  tags: ["autodocs"],
} satisfies Meta<typeof KnobDialControls>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
