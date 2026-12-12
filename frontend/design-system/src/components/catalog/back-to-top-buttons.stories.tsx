import type { Meta, StoryObj } from "@storybook/react";

import { BackToTopButtons } from "./back-to-top-buttons";

const meta = {
  title: "Catalog/Data/Back to top buttons",
  component: BackToTopButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof BackToTopButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
