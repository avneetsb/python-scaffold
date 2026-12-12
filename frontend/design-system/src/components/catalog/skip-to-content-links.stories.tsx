import type { Meta, StoryObj } from "@storybook/react";

import { SkipToContentLinks } from "./skip-to-content-links";

const meta = {
  title: "Catalog/Data/Skip-to-content links",
  component: SkipToContentLinks,
  tags: ["autodocs"],
} satisfies Meta<typeof SkipToContentLinks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
