import type { Meta, StoryObj } from "@storybook/react";

import { SkipToContentLinks } from "./skip-to-content-links";

const meta = {
  title: "Catalog/Components/Skip-to-content links",
  component: SkipToContentLinks,
  tags: ["autodocs"],
} satisfies Meta<typeof SkipToContentLinks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
