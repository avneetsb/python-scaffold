import type { Meta, StoryObj } from "@storybook/react";

import { ImageSliders } from "./image-sliders";

const meta = {
  title: "Catalog/Data/Image sliders",
  component: ImageSliders,
  tags: ["autodocs"],
} satisfies Meta<typeof ImageSliders>;

export default meta;

type Story = StoryObj<typeof meta>;

function picture(caption: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="gray"/><text x="16" y="96" font-size="20" fill="white">${caption}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const IMAGES = [
  { src: picture("Harbour"), alt: "Harbour at dawn" },
  { src: picture("Quarry"), alt: "Quarry edge" },
  { src: picture("Summit"), alt: "Summit view" },
];

export const Default: Story = {
  args: { images: IMAGES, label: "Port photos" },
};

export const Empty: Story = {
  args: { images: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Failed: Story = {
  args: { error: "Photos could not be loaded." },
};

export const Disabled: Story = {
  args: { images: IMAGES, label: "Port photos", disabled: true },
};

export const Light: Story = {
  args: { images: IMAGES, label: "Port photos" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { images: IMAGES, label: "Port photos" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
