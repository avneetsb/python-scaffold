import type { Meta, StoryObj } from "@storybook/react";

import { StickyFooters } from "./sticky-footers";

const meta = {
  title: "Catalog/Data/Sticky footers",
  component: StickyFooters,
  tags: ["autodocs"],
} satisfies Meta<typeof StickyFooters>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { text: "Saved just now", scrollY: 90 },
};

export const Empty: Story = {
  args: { text: "", scrollY: 90 },
};

export const Hidden: Story = {
  args: { scrollY: 10 },
};

export const Light: Story = {
  args: { text: "Saved just now", scrollY: 90 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { text: "Saved just now", scrollY: 90 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
