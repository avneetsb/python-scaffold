import type { Meta, StoryObj } from "@storybook/react";

import { TimeAndSalesTape } from "./time-and-sales-tape";

const meta = {
  title: "Catalog/Data/Time and sales tape",
  component: TimeAndSalesTape,
  tags: ["autodocs"],
} satisfies Meta<typeof TimeAndSalesTape>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { prints: [] },
};

export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
