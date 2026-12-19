import type { Meta, StoryObj } from "@storybook/react";

import { Pills } from "./pills";

const meta = {
  title: "Catalog/Data/Pills",
  component: Pills,
  tags: ["autodocs"],
} satisfies Meta<typeof Pills>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Design", "Code", "Review"], defaultSelected: ["Code"] },
};

export const Empty: Story = {
  args: { items: [] },
};

export const Disabled: Story = {
  args: { items: ["Design", "Code"], disabled: true },
};

export const Light: Story = {
  args: { items: ["Design", "Code", "Review"], defaultSelected: ["Code"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { items: ["Design", "Code", "Review"], defaultSelected: ["Code"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
