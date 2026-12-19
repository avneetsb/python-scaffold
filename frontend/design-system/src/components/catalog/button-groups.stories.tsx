import type { Meta, StoryObj } from "@storybook/react";

import { ButtonGroups } from "../presets/button-groups";

const meta = {
  title: "Catalog/Data/Button groups",
  component: ButtonGroups,
  tags: ["autodocs"],
} satisfies Meta<typeof ButtonGroups>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Alignment" },
};

export const Empty: Story = {
  args: { label: "Alignment", items: [] },
};

export const Light: Story = {
  args: { label: "Alignment" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Alignment" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
