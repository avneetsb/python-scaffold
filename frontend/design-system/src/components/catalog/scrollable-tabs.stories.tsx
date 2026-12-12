import type { Meta, StoryObj } from "@storybook/react";

import { ScrollableTabs } from "./scrollable-tabs";

const meta = {
  title: "Catalog/Data/Scrollable tabs",
  component: ScrollableTabs,
  tags: ["autodocs"],
} satisfies Meta<typeof ScrollableTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
