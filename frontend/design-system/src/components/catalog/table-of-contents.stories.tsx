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
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
