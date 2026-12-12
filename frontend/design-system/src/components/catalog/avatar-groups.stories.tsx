import type { Meta, StoryObj } from "@storybook/react";

import { AvatarGroups } from "./avatar-groups";

const meta = {
  title: "Catalog/Data/Avatar groups",
  component: AvatarGroups,
  tags: ["autodocs"],
} satisfies Meta<typeof AvatarGroups>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { names: ["Ada", "Grace", "Linus", "Ken"], max: 3 },
};

export const Empty: Story = {
  args: { names: [] },
};

export const Light: Story = {
  args: { names: ["Ada", "Grace", "Linus", "Ken"], max: 3 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { names: ["Ada", "Grace", "Linus", "Ken"], max: 3 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
