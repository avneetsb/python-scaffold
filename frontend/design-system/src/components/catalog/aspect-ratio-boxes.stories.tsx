import type { Meta, StoryObj } from "@storybook/react";

import { AspectRatioBoxes } from "./aspect-ratio-boxes";

const meta = {
  title: "Catalog/Data/Aspect ratio boxes",
  component: AspectRatioBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof AspectRatioBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { ratioWidth: 16, ratioHeight: 9, children: "16:9 video frame" },
};

export const Invalid: Story = {
  args: { ratioWidth: 0, ratioHeight: 9, children: "Falls back to 1:1" },
};

export const Empty: Story = {
  args: { children: null },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "The video could not be loaded." },
};

export const Light: Story = {
  args: { ratioWidth: 16, ratioHeight: 9, children: "16:9 video frame" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { ratioWidth: 16, ratioHeight: 9, children: "16:9 video frame" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
