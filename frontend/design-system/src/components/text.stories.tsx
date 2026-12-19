import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "./primitives";

const meta = {
  title: "Primitives/Text",
  component: Text,
  tags: ["autodocs"],
} satisfies Meta<typeof Text>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Body: Story = { args: { children: "Body text", size: "md" } };
export const Muted: Story = { args: { children: "Muted text", tone: "muted" } };
export const Heading: Story = {
  args: { children: "Heading", as: "h2", weight: "semibold", size: "xl" },
};
