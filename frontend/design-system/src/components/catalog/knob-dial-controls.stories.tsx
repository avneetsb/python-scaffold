import type { Meta, StoryObj } from "@storybook/react";

import { KnobDialControls } from "./knob-dial-controls";

const meta = {
  title: "Catalog/Data/Knob/Dial controls",
  component: KnobDialControls,
  tags: ["autodocs"],
} satisfies Meta<typeof KnobDialControls>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
