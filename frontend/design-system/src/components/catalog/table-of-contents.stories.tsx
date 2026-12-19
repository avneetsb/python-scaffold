import type { Meta, StoryObj } from "@storybook/react";

import { TableOfContents } from "./table-of-contents";

const meta = {
  title: "Catalog/Data/Table of contents (TOC)",
  component: TableOfContents,
  tags: ["autodocs"],
} satisfies Meta<typeof TableOfContents>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    headings: [
      { id: "intro", text: "Introduction", level: 1 },
      { id: "setup", text: "Setup", level: 2 },
      { id: "usage", text: "Usage", level: 1 },
    ],
    activeId: "setup",
  },
};

export const Empty: Story = {
  args: { headings: [] },
};

export const Loading: Story = {
  args: { loading: true },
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
