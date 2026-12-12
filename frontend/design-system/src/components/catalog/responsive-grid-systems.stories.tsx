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
  args: { width: 1200, label: "Cards" },
};

export const Empty: Story = {
  args: { items: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  args: { width: 1200, label: "Cards" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { width: 1200, label: "Cards" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
