/** A file the API sent back: the bytes and the name to save it under. */
export interface DownloadedFile {
  blob: Blob;
  filename: string;
}
