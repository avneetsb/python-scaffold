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
  args: { name: "Ada Lovelace" },
};

export const Blank: Story = {
  args: { name: "" },
};

export const Fallback: Story = {
  args: { name: "Grace Hopper", src: "/missing-avatar.png" },
};

export const Light: Story = {
  args: { name: "Ada Lovelace" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { name: "Ada Lovelace" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
