import type { Meta, StoryObj } from "@storybook/react";

import { SkipToContentLinks } from "./skip-to-content-links";

const meta = {
  title: "Catalog/Data/Skip-to-content links",
  component: SkipToContentLinks,
  tags: ["autodocs"],
} satisfies Meta<typeof SkipToContentLinks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { targetId: "main-content", label: "Skip to main content" },
};

export const Empty: Story = {
  args: { targetId: "" },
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
