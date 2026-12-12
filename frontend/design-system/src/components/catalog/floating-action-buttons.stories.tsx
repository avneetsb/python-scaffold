import type { Meta, StoryObj } from "@storybook/react";

import { FloatingActionButtons } from "../presets/floating-action-buttons";

const meta = {
  title: "Catalog/Actions/Floating Action Buttons (FAB)",
  component: FloatingActionButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof FloatingActionButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Create" },
};

export const Unavailable: Story = {
  args: { label: "Create", unavailable: true },
};

export const Light: Story = {
  args: { label: "Create" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Create" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
