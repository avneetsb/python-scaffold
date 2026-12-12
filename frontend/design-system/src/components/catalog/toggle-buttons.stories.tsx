import type { Meta, StoryObj } from "@storybook/react";

import { ToggleButtons } from "../presets/toggle-buttons";

const meta = {
  title: "Catalog/Data/Toggle buttons",
  component: ToggleButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof ToggleButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Off: Story = {
  args: { label: "Bold" },
};

export const On: Story = {
  args: { label: "Bold", defaultPressed: true },
};

export const Disabled: Story = {
  args: { label: "Bold", disabled: true },
};

export const Light: Story = {
  args: { label: "Bold", defaultPressed: true },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Bold", defaultPressed: true },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
