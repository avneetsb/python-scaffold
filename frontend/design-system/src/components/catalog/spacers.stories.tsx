import type { Meta, StoryObj } from "@storybook/react";

import { Spacers } from "./spacers";

const meta = {
  title: "Catalog/Data/Spacers",
  component: Spacers,
  tags: ["autodocs"],
} satisfies Meta<typeof Spacers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
