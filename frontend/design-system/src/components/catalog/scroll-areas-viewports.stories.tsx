import type { Meta, StoryObj } from "@storybook/react";

import { ScrollAreasViewports } from "./scroll-areas-viewports";

const meta = {
  title: "Catalog/Data/Scroll areas/Viewports",
  component: ScrollAreasViewports,
  tags: ["autodocs"],
} satisfies Meta<typeof ScrollAreasViewports>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
