import type { Meta, StoryObj } from "@storybook/react";

import { Sidebars } from "../presets/sidebars";

const meta = {
  title: "Catalog/Data/Sidebars",
  component: Sidebars,
  tags: ["autodocs"],
} satisfies Meta<typeof Sidebars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Main", items: ["Dashboard", "Projects", "Settings"] },
};

export const Light: Story = {
  args: { label: "Main", items: ["Dashboard", "Projects", "Settings"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Main", items: ["Dashboard", "Projects", "Settings"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
