import type { Meta, StoryObj } from "@storybook/react";

import { CalloutBoxes } from "../presets/callout-boxes";

const meta = {
  title: "Catalog/Data/Callout boxes",
  component: CalloutBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof CalloutBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Note: Story = {
  args: { tone: "note", children: "Read this before you start." },
};

export const Tip: Story = {
  args: { tone: "tip", children: "Export the report as CSV to share it." },
};

export const Warning: Story = {
  args: { tone: "warning", children: "Backup first. Changes cannot be undone." },
};

export const Empty: Story = {
  args: { tone: "note", children: null },
};

export const Light: Story = {
  args: { tone: "warning", children: "Backup first. Changes cannot be undone." },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { tone: "warning", children: "Backup first. Changes cannot be undone." },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
