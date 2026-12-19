import type { Meta, StoryObj } from "@storybook/react";

import { KeyValueLists } from "../presets/key-value-lists";

const meta = {
  title: "Catalog/Data/Key-value lists",
  component: KeyValueLists,
  tags: ["autodocs"],
} satisfies Meta<typeof KeyValueLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: "Account",
    entries: [
      { key: "Plan", value: "Team" },
      { key: "Renewal", value: null },
    ],
  },
};

export const Empty: Story = {
  args: { entries: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Error: Story = {
  args: { error: "Account details are unavailable." },
};

export const Light: Story = {
  args: {
    label: "Account",
    entries: [
      { key: "Plan", value: "Team" },
      { key: "Renewal", value: null },
    ],
  },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: {
    label: "Account",
    entries: [
      { key: "Plan", value: "Team" },
      { key: "Renewal", value: null },
    ],
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
