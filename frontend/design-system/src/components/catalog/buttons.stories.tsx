import type { Meta, StoryObj } from "@storybook/react";

import { Buttons } from "./buttons";

const meta = {
  title: "Catalog/Data/Buttons",
  component: Buttons,
  tags: ["autodocs"],
} satisfies Meta<typeof Buttons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
