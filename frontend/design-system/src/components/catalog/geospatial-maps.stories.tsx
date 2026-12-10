import type { Meta, StoryObj } from "@storybook/react";

import { GeospatialMaps } from "./geospatial-maps";

const meta = {
  title: "Catalog/Data/Geospatial maps",
  component: GeospatialMaps,
  tags: ["autodocs"],
} satisfies Meta<typeof GeospatialMaps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
