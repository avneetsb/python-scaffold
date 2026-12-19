import type { Meta, StoryObj } from "@storybook/react";

import { Tags } from "./tags";

const meta = {
  title: "Catalog/Data/Tags",
  component: Tags,
  tags: ["autodocs"],
} satisfies Meta<typeof Tags>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { initial: ["design", "review"] },
};

export const Empty: Story = {
  args: { initial: [] },
};

export const Disabled: Story = {
  args: { initial: ["design"], disabled: true },
};

export const Light: Story = {
  args: { initial: ["design", "review"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { initial: ["design", "review"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
