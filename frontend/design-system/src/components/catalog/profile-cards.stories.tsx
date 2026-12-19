import type { Meta, StoryObj } from "@storybook/react";

import { ProfileCards } from "../presets/profile-cards";

const meta = {
  title: "Catalog/Data/Profile cards",
  component: ProfileCards,
  tags: ["autodocs"],
} satisfies Meta<typeof ProfileCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { name: "Grace Hopper", role: "Rear Admiral", email: "grace@example.com" },
};

export const Empty: Story = {
  args: { name: "" },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Error: Story = {
  args: { error: "The profile could not be loaded." },
};

export const Light: Story = {
  args: { name: "Grace Hopper", role: "Rear Admiral", email: "grace@example.com" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { name: "Grace Hopper", role: "Rear Admiral", email: "grace@example.com" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
