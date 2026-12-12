import type { Meta, StoryObj } from "@storybook/react";

import { SplitPanes } from "./split-panes";

const meta = {
  title: "Catalog/Data/Split panes",
  component: SplitPanes,
  tags: ["autodocs"],
} satisfies Meta<typeof SplitPanes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
