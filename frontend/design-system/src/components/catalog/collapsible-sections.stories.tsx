import type { Meta, StoryObj } from "@storybook/react";

import { CollapsibleSections } from "./collapsible-sections";

const meta = {
  title: "Catalog/Data/Collapsible sections",
  component: CollapsibleSections,
  tags: ["autodocs"],
} satisfies Meta<typeof CollapsibleSections>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
