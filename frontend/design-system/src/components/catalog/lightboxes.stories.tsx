import type { Meta, StoryObj } from "@storybook/react";

import { Lightboxes } from "./lightboxes";

const meta = {
  title: "Catalog/Data/Lightboxes",
  component: Lightboxes,
  tags: ["autodocs"],
} satisfies Meta<typeof Lightboxes>;

export default meta;

type Story = StoryObj<typeof meta>;

const THEME_ARGS = {
  images: [
    { src: "/images/a.png", alt: "Chart of monthly revenue" },
    { src: "/images/b.png", alt: "Chart of monthly costs" },
  ],
};

export const Default: Story = {};
export const Empty: Story = {
  args: { images: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Images unavailable." },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Light: Story = {
  args: THEME_ARGS,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: THEME_ARGS,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
