import type { Meta, StoryObj } from "@storybook/react";

import { IconButtons } from "./icon-buttons";

const meta = {
  title: "Catalog/Data/Icon buttons",
  component: IconButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof IconButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
