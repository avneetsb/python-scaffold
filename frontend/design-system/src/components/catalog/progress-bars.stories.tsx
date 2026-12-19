import type { Meta, StoryObj } from "@storybook/react";

import { ProgressBars } from "../presets/progress-bars";

const meta = {
  title: "Catalog/Data/Progress bars",
  component: ProgressBars,
  tags: ["autodocs"],
} satisfies Meta<typeof ProgressBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InProgress: Story = {
  args: { value: 42, label: "Upload progress" },
};

export const NotStarted: Story = {
  args: { value: 0, label: "Upload progress" },
};

export const Complete: Story = {
  args: { value: 100, label: "Upload progress" },
};

export const Light: Story = {
  args: { value: 42, label: "Upload progress" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { value: 42, label: "Upload progress" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
