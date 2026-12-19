import type { Meta, StoryObj } from "@storybook/react";

import { HorizontalRules } from "./horizontal-rules";

const meta = {
  title: "Catalog/Data/Horizontal rules",
  component: HorizontalRules,
  tags: ["autodocs"],
} satisfies Meta<typeof HorizontalRules>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { inset: false },
};

export const Inset: Story = {
  args: { inset: true },
};

export const Light: Story = {
  args: { inset: true },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { inset: true },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
