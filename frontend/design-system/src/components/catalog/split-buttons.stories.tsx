import type { Meta, StoryObj } from "@storybook/react";

import { SplitButtons } from "../presets/split-buttons";

const meta = {
  title: "Catalog/Data/Split buttons",
  component: SplitButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof SplitButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { primary: "Publish", options: ["Schedule", "Save draft"] },
};

export const NoAlternatives: Story = {
  args: { primary: "Publish", options: [] },
};

export const Light: Story = {
  args: { primary: "Publish", options: ["Schedule", "Save draft"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { primary: "Publish", options: ["Schedule", "Save draft"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
