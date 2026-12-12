import type { Meta, StoryObj } from "@storybook/react";

import { DefinitionLists } from "./definition-lists";

const meta = {
  title: "Catalog/Data/Definition lists",
  component: DefinitionLists,
  tags: ["autodocs"],
} satisfies Meta<typeof DefinitionLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
