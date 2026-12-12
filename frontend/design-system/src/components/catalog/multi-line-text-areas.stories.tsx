import type { Meta, StoryObj } from "@storybook/react";

import { MultiLineTextAreas } from "../presets/multi-line-text-areas";

const meta = {
  title: "Catalog/Data/Multi-line text areas",
  component: MultiLineTextAreas,
  tags: ["autodocs"],
} satisfies Meta<typeof MultiLineTextAreas>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Notes", limit: 200 },
};

export const NearLimit: Story = {
  args: { label: "Notes", limit: 10 },
};

export const Light: Story = {
  args: { label: "Notes", limit: 200 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Notes", limit: 200 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
