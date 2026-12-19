import type { Meta, StoryObj } from "@storybook/react";

import { Dividers } from "./dividers";

const meta = {
  title: "Catalog/Data/Dividers",
  component: Dividers,
  tags: ["autodocs"],
} satisfies Meta<typeof Dividers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Summary" },
};

export const Empty: Story = {
  args: { label: "" },
};

export const Light: Story = {
  args: { label: "Summary" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Summary" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
