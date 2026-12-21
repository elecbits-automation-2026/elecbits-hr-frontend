import type { AxiosRequestConfig } from 'axios';

import type { DownloadedFile } from '@typeDefs/services/api/file.api.service.type';
import { api } from '@utils/axiosInstance';

/**
 * GET a file through axios (so the auth header travels with it). The name comes from the
 * response's Content-Disposition, else `fallbackName`. Saving or opening it is the caller's
 * job (`saveFile` / `openFile` in utils/download).
 */
export const getFile = async (
  url: string,
  fallbackName: string,
  config?: AxiosRequestConfig,
): Promise<DownloadedFile> => {
  const res = await api.get<Blob>(url, { ...config, responseType: 'blob' });
  const disposition = String(res.headers['content-disposition'] ?? '');
  return {
    blob: res.data,
    filename: /filename="([^"]+)"/.exec(disposition)?.[1] ?? fallbackName,
  };
};
