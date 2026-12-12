import type { Meta, StoryObj } from "@storybook/react";

import { ProfileCards } from "./profile-cards";

const meta = {
  title: "Catalog/Data/Profile cards",
  component: ProfileCards,
  tags: ["autodocs"],
} satisfies Meta<typeof ProfileCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
