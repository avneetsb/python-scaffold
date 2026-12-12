import type { Meta, StoryObj } from "@storybook/react";

import { DockedToolbars } from "./docked-toolbars";

const meta = {
  title: "Catalog/Data/Docked toolbars",
  component: DockedToolbars,
  tags: ["autodocs"],
} satisfies Meta<typeof DockedToolbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { tools: ["Bold", "Italic", "Link"], label: "Formatting", edge: "top" },
};

export const Empty: Story = {
  args: { tools: [] },
};

export const BottomEdge: Story = {
  args: { edge: "bottom" },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Light: Story = {
  args: { tools: ["Bold", "Italic", "Link"], label: "Formatting", edge: "top" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { tools: ["Bold", "Italic", "Link"], label: "Formatting", edge: "top" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
