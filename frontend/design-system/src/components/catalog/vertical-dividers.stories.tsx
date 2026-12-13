import type { Meta, StoryObj } from "@storybook/react";

import { VerticalDividers } from "./vertical-dividers";

const meta = {
  title: "Catalog/Data/Vertical dividers",
  component: VerticalDividers,
  tags: ["autodocs"],
} satisfies Meta<typeof VerticalDividers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Assets" },
};

export const Decorative: Story = {
  args: { label: "" },
};

export const Light: Story = {
  args: { label: "Assets" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Assets" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
