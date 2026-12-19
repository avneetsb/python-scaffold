import type { Meta, StoryObj } from "@storybook/react";

import { GhostButtons } from "../presets/ghost-buttons";

const meta = {
  title: "Catalog/Data/Ghost buttons",
  component: GhostButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof GhostButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Cancel" },
};

export const Disabled: Story = {
  args: { label: "Cancel", disabled: true },
};

export const Light: Story = {
  args: { label: "Cancel" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Cancel" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
