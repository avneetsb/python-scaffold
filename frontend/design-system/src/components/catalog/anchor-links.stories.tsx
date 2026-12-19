import type { Meta, StoryObj } from "@storybook/react";

import { AnchorLinks } from "./anchor-links";

const meta = {
  title: "Catalog/Data/Anchor links",
  component: AnchorLinks,
  tags: ["autodocs"],
} satisfies Meta<typeof AnchorLinks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    links: [
      { id: "overview", label: "Overview" },
      { id: "details", label: "Details" },
      { id: "history", label: "History" },
    ],
    activeId: "details",
  },
};

export const Empty: Story = {
  args: { links: [] },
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
