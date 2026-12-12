import type { Meta, StoryObj } from "@storybook/react";

import { Carousels } from "./carousels";

const meta = {
  title: "Catalog/Data/Carousels",
  component: Carousels,
  tags: ["autodocs"],
} satisfies Meta<typeof Carousels>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
