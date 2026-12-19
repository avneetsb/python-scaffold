import type { Meta, StoryObj } from "@storybook/react";

import { Spacers } from "./spacers";

const meta = {
  title: "Catalog/Data/Spacers",
  component: Spacers,
  tags: ["autodocs"],
} satisfies Meta<typeof Spacers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { size: 16 },
};

export const Large: Story = {
  args: { size: 64 },
};

export const Empty: Story = {
  args: { size: 0 },
};

export const Light: Story = {
  args: { size: 32 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { size: 32 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
