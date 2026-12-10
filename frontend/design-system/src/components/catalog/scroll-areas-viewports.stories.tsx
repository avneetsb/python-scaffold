import type { Meta, StoryObj } from "@storybook/react";

import { ScrollAreasViewports } from "./scroll-areas-viewports";

const meta = {
  title: "Catalog/Components/Scroll areas/Viewports",
  component: ScrollAreasViewports,
  tags: ["autodocs"],
} satisfies Meta<typeof ScrollAreasViewports>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
