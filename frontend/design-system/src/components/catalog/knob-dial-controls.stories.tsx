import type { Meta, StoryObj } from "@storybook/react";

import { KnobDialControls } from "../presets/knob-dial-controls";

const meta = {
  title: "Catalog/Data/Knob/Dial controls",
  component: KnobDialControls,
  tags: ["autodocs"],
} satisfies Meta<typeof KnobDialControls>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Volume", value: 50, min: 0, max: 100 },
};

export const Light: Story = {
  args: { label: "Volume", value: 50, min: 0, max: 100 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Volume", value: 50, min: 0, max: 100 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
