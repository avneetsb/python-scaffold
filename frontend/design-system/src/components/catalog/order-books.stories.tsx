import type { Meta, StoryObj } from "@storybook/react";

import { OrderBooks } from "./order-books";

const meta = {
  title: "Catalog/Data/Order books",
  component: OrderBooks,
  tags: ["autodocs"],
} satisfies Meta<typeof OrderBooks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
