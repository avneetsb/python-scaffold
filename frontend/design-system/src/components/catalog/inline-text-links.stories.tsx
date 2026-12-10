import type { Meta, StoryObj } from "@storybook/react";

import { InlineTextLinks } from "./inline-text-links";

const meta = {
  title: "Catalog/Components/Inline text links",
  component: InlineTextLinks,
  tags: ["autodocs"],
} satisfies Meta<typeof InlineTextLinks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
