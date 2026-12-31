export type ImageAttributes = {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
};

/** Omitted fields stay unchanged. A null dimension returns to automatic sizing. */
export type ImageUpdate = {
  alt?: string;
  width?: number | null;
  height?: number | null;
};

type UploadResult = string | ImageAttributes;

export type ImageOptions = {
  /** Show corner handles by default. Disabling them keeps updateImage available. */
  resize?: boolean;
  allowSource?: (url: URL) => boolean;
  onError?: (error: unknown, file: File) => void;
  /** With an upload handler, defaults to true. Set false to wait for Image.uploadPending(editor). */
  autoUpload?: boolean;
  /** Return one result per file in input order, even for a single image. */
  upload?: (files: File[], signal: AbortSignal) => Promise<UploadResult[]>;
};
