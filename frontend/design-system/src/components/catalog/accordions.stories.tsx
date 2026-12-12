import type { Meta, StoryObj } from "@storybook/react";

import { Accordions } from "./accordions";

const meta = {
  title: "Catalog/Data/Accordions",
  component: Accordions,
  tags: ["autodocs"],
} satisfies Meta<typeof Accordions>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
