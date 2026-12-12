import type { Meta, StoryObj } from "@storybook/react";

import { ToggleSwitches } from "../presets/toggle-switches";

const meta = {
  title: "Catalog/Data/Toggle switches",
  component: ToggleSwitches,
  tags: ["autodocs"],
} satisfies Meta<typeof ToggleSwitches>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Off: Story = {
  args: { defaultChecked: false },
};

export const On: Story = {
  args: { defaultChecked: true },
};

export const Light: Story = {
  args: { defaultChecked: true },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { defaultChecked: true },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
