import type { Meta, StoryObj } from "@storybook/react";

import { IconButtons } from "../presets/icon-buttons";

const meta = {
  title: "Catalog/Data/Icon buttons",
  component: IconButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof IconButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Close" },
};

export const Disabled: Story = {
  args: { label: "Close", disabled: true },
};

export const Light: Story = {
  args: { label: "Close" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Close" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
