import type { Meta, StoryObj } from "@storybook/react";

import { CheckboxGroups } from "../presets/checkbox-groups";

const meta = {
  title: "Catalog/Data/Checkbox groups",
  component: CheckboxGroups,
  tags: ["autodocs"],
} satisfies Meta<typeof CheckboxGroups>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Notify me by" },
};

export const Empty: Story = {
  args: { label: "Notify me by", options: [] },
};

export const Light: Story = {
  args: { label: "Notify me by" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Notify me by" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
