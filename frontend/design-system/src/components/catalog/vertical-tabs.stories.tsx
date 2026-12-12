import type { Meta, StoryObj } from "@storybook/react";

import { VerticalTabs } from "./vertical-tabs";

const meta = {
  title: "Catalog/Data/Vertical tabs",
  component: VerticalTabs,
  tags: ["autodocs"],
} satisfies Meta<typeof VerticalTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
