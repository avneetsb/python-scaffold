import type { Meta, StoryObj } from "@storybook/react";

import { Snackbars } from "./snackbars";

const meta = {
  title: "Catalog/Data/Snackbars",
  component: Snackbars,
  tags: ["autodocs"],
} satisfies Meta<typeof Snackbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
