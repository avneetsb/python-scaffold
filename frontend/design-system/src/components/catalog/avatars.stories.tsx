import type { Meta, StoryObj } from "@storybook/react";

import { Avatars } from "./avatars";

const meta = {
  title: "Catalog/Data/Avatars",
  component: Avatars,
  tags: ["autodocs"],
} satisfies Meta<typeof Avatars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
