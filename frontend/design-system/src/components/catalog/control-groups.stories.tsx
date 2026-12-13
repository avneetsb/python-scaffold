import type { Meta, StoryObj } from "@storybook/react";

import { ControlGroups } from "./control-groups";

const meta = {
  title: "Catalog/Components/ControlGroups",
  component: ControlGroups,
  tags: ["autodocs"],
} satisfies Meta<typeof ControlGroups>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: "Workspace settings" },
};

export const CustomLabels: Story = {
  args: {
    title: "Alerts",
    switchLabel: "Email",
    checkboxLabel: "Weekly digest",
    sliderLabel: "Frequency",
  },
};

export const Light: Story = {
  args: { title: "Workspace settings" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { title: "Workspace settings" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
