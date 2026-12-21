import type { DownloadedFile } from '@typeDefs/services/api/file.api.service.type';

/** Save a file the API sent back, under its own name. */
export const saveFile = ({ blob, filename }: DownloadedFile): void => {
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 60_000);
};

/** Open a file the API sent back in a new tab (PDFs and images show in the browser). */
export const openFile = ({ blob }: DownloadedFile): void => {
  const href = URL.createObjectURL(blob);
  window.open(href, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(href), 60_000);
};

/** Save data as a pretty-printed JSON file. */
export const saveJson = (data: unknown, filename: string): void =>
  saveFile({
    blob: new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    filename,
  });
