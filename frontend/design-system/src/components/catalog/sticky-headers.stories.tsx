import type { Meta, StoryObj } from "@storybook/react";

import { StickyHeaders } from "./sticky-headers";

const meta = {
  title: "Catalog/Data/Sticky headers",
  component: StickyHeaders,
  tags: ["autodocs"],
} satisfies Meta<typeof StickyHeaders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: "Dashboard" },
};

export const Compact: Story = {
  args: { title: "Dashboard", scrollY: 200 },
};

export const Light: Story = {
  args: { title: "Dashboard" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { title: "Dashboard" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
