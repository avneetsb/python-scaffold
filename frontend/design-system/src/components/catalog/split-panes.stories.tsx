import type { Meta, StoryObj } from "@storybook/react";

import { SplitPanes } from "./split-panes";

const meta = {
  title: "Catalog/Data/Split panes",
  component: SplitPanes,
  tags: ["autodocs"],
} satisfies Meta<typeof SplitPanes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { initial: 40, minPercent: 10, label: "Split view" },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Light: Story = {
  args: { initial: 40, minPercent: 10, label: "Split view" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { initial: 40, minPercent: 10, label: "Split view" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
