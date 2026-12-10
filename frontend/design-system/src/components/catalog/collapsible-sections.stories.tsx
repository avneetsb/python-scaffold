import type { Meta, StoryObj } from "@storybook/react";

import { CollapsibleSections } from "./collapsible-sections";

const meta = {
  title: "Catalog/Components/Collapsible sections",
  component: CollapsibleSections,
  tags: ["autodocs"],
} satisfies Meta<typeof CollapsibleSections>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
