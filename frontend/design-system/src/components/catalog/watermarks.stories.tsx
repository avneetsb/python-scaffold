import type { Meta, StoryObj } from "@storybook/react";

import { Watermarks } from "../presets/watermarks";

const meta = {
  title: "Catalog/Data/Watermarks",
  component: Watermarks,
  tags: ["autodocs"],
} satisfies Meta<typeof Watermarks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { text: "DRAFT", opacity: 0.15 },
};

export const Empty: Story = {
  args: { text: "" },
};

export const Light: Story = {
  args: { text: "DRAFT", opacity: 0.15 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { text: "DRAFT", opacity: 0.15 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
