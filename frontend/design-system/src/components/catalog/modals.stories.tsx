import type { Meta, StoryObj } from "@storybook/react";

import { Modals } from "./modals";

const meta = {
  title: "Catalog/Data/Modals",
  component: Modals,
  tags: ["autodocs"],
} satisfies Meta<typeof Modals>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
