import type { Meta, StoryObj } from "@storybook/react";

import { CommandPalettes } from "../presets/command-palettes";

const meta = {
  title: "Catalog/Data/Command palettes",
  component: CommandPalettes,
  tags: ["autodocs"],
} satisfies Meta<typeof CommandPalettes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};

export const Light: Story = {
  args: {},
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: {},
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
