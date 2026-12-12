import type { Meta, StoryObj } from "@storybook/react";

import { SkeletonScreens } from "../presets/skeleton-screens";

const meta = {
  title: "Catalog/Data/Skeleton screens",
  component: SkeletonScreens,
  tags: ["autodocs"],
} satisfies Meta<typeof SkeletonScreens>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { lines: 3, label: "Loading content" },
};

export const Paragraph: Story = {
  args: { lines: 6, label: "Loading article" },
};

export const Single: Story = {
  args: { lines: 1, label: "Loading content" },
};

export const Light: Story = {
  args: { lines: 3, label: "Loading content" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { lines: 3, label: "Loading content" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
