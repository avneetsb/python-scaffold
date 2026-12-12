import type { Meta, StoryObj } from "@storybook/react";

import { ToggleSwitches } from "./toggle-switches";

const meta = {
  title: "Catalog/Data/Toggle switches",
  component: ToggleSwitches,
  tags: ["autodocs"],
} satisfies Meta<typeof ToggleSwitches>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
