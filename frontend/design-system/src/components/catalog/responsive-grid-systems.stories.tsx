import type { Meta, StoryObj } from "@storybook/react";

import { ResponsiveGridSystems } from "./responsive-grid-systems";

const meta = {
  title: "Catalog/Data/Responsive grid systems",
  component: ResponsiveGridSystems,
  tags: ["autodocs"],
} satisfies Meta<typeof ResponsiveGridSystems>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
