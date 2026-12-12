import type { Meta, StoryObj } from "@storybook/react";

import { CollapsibleNavigationRails } from "./collapsible-navigation-rails";

const meta = {
  title: "Catalog/Data/Collapsible navigation rails",
  component: CollapsibleNavigationRails,
  tags: ["autodocs"],
} satisfies Meta<typeof CollapsibleNavigationRails>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
