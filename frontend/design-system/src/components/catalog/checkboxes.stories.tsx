import type { Meta, StoryObj } from "@storybook/react";

import { Checkboxes } from "../presets/checkboxes";

const meta = {
  title: "Catalog/Data/Checkboxes",
  component: Checkboxes,
  tags: ["autodocs"],
} satisfies Meta<typeof Checkboxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {
  args: { label: "Accept terms" },
};

export const Checked: Story = {
  args: { label: "Accept terms", defaultChecked: true },
};

export const Disabled: Story = {
  args: { label: "Accept terms", disabled: true },
};

export const Light: Story = {
  args: { label: "Accept terms" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Accept terms" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
