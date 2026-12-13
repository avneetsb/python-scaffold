import type { Meta, StoryObj } from "@storybook/react";

import { InlineTextLinks } from "./inline-text-links";

const meta = {
  title: "Catalog/Data/Inline text links",
  component: InlineTextLinks,
  tags: ["autodocs"],
} satisfies Meta<typeof InlineTextLinks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { href: "/docs", children: "the documentation" },
};

export const External: Story = {
  args: { href: "https://example.com", external: true, children: "the vendor guide" },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
