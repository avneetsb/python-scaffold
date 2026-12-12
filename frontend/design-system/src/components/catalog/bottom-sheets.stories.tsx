import type { Meta, StoryObj } from "@storybook/react";

import { BottomSheets } from "./bottom-sheets";

const meta = {
  title: "Catalog/Data/Bottom sheets",
  component: BottomSheets,
  tags: ["autodocs"],
} satisfies Meta<typeof BottomSheets>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
