import { DsSurface, type DsSurfaceProps } from "../surface";

export type FileUploadersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * File uploaders — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function FileUploaders(props: FileUploadersProps) {
  return <DsSurface component="file-uploaders" label="File uploaders" {...props} />;
}
