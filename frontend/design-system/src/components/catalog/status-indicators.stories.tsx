import type { Meta, StoryObj } from "@storybook/react";

import { StatusIndicators } from "./status-indicators";

const meta = {
  title: "Catalog/Data/Status indicators",
  component: StatusIndicators,
  tags: ["autodocs"],
} satisfies Meta<typeof StatusIndicators>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Passed: Story = {
  args: { status: "passed" },
};

export const Running: Story = {
  args: { status: "running" },
};

export const Failed: Story = {
  args: { status: "failed" },
};

export const NoStatus: Story = {
  args: { status: null },
};

export const Light: Story = {
  args: { status: "passed" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { status: "passed" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
