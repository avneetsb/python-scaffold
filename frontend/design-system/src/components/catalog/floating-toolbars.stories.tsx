import type { Meta, StoryObj } from "@storybook/react";

import { FloatingToolbars } from "./floating-toolbars";

const meta = {
  title: "Catalog/Data/Floating toolbars",
  component: FloatingToolbars,
  tags: ["autodocs"],
} satisfies Meta<typeof FloatingToolbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { tools: ["Comment", "Highlight", "Share"], label: "Selection tools" },
};

export const Empty: Story = {
  args: { tools: [] },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Light: Story = {
  args: { tools: ["Comment", "Highlight", "Share"], label: "Selection tools" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { tools: ["Comment", "Highlight", "Share"], label: "Selection tools" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
