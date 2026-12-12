import type { Meta, StoryObj } from "@storybook/react";

import { RibbonToolbars } from "./ribbon-toolbars";

const meta = {
  title: "Catalog/Data/Ribbon toolbars",
  component: RibbonToolbars,
  tags: ["autodocs"],
} satisfies Meta<typeof RibbonToolbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    groups: [
      { name: "Clipboard", tools: ["Paste", "Copy"] },
      { name: "Insert", tools: ["Table", "Image"] },
    ],
  },
};

export const Empty: Story = {
  args: { groups: [] },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Light: Story = {
  args: {
    groups: [
      { name: "Clipboard", tools: ["Paste", "Copy"] },
      { name: "Insert", tools: ["Table", "Image"] },
    ],
  },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: {
    groups: [
      { name: "Clipboard", tools: ["Paste", "Copy"] },
      { name: "Insert", tools: ["Table", "Image"] },
    ],
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
