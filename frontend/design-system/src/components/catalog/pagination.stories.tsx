import type { Meta, StoryObj } from "@storybook/react";

import { Pagination } from "./pagination";

const meta = {
  title: "Catalog/Data/Pagination",
  component: Pagination,
  tags: ["autodocs"],
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { pageCount: 5, defaultPage: 2 },
};

export const LongRange: Story = {
  args: { pageCount: 40, defaultPage: 20 },
};

export const Empty: Story = {
  args: { pageCount: 0 },
};

export const Loading: Story = {
  args: { pageCount: 5, defaultPage: 3, loading: true },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
