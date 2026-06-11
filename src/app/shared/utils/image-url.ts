import { environment } from '../../../environments/environment';

const IMAGE_BASE = environment.imageBaseUrl || environment.apiBaseUrl;

export function resolveImageUrl(url: string | undefined): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return IMAGE_BASE + url;
}
