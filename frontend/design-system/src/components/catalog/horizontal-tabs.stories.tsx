import type { Meta, StoryObj } from "@storybook/react";

import { HorizontalTabs } from "./horizontal-tabs";

const meta = {
  title: "Catalog/Data/Horizontal tabs",
  component: HorizontalTabs,
  tags: ["autodocs"],
} satisfies Meta<typeof HorizontalTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
