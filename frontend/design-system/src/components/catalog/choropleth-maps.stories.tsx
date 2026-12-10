import type { Meta, StoryObj } from "@storybook/react";

import { ChoroplethMaps } from "./choropleth-maps";

const meta = {
  title: "Catalog/Data/Choropleth maps",
  component: ChoroplethMaps,
  tags: ["autodocs"],
} satisfies Meta<typeof ChoroplethMaps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
