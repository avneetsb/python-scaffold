import type { Meta, StoryObj } from "@storybook/react";

import { InlineTextLinks } from "./inline-text-links";

const meta = {
  title: "Catalog/Data/Inline text links",
  component: InlineTextLinks,
  tags: ["autodocs"],
} satisfies Meta<typeof InlineTextLinks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
