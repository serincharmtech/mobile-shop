// Cloudinary URLs get on-the-fly transforms: modern format (WebP/AVIF),
// automatic quality, and a width cap. A 4 MB phone photo becomes ~40 KB.
// Pexels and Unsplash URLs (demo catalog only, see src/lib/demo-catalog.ts)
// are resized by their own CDNs. Demo photos in /public/demo come in two
// sizes (-480.webp, -960.webp). Other URLs pass through unchanged.

const UPLOAD = '/image/upload/';
const PEXELS = 'images.pexels.com/';
const UNSPLASH = 'images.unsplash.com/';
const DEMO = /^\/demo\/.+-960\.webp$/;

export function cld(url: string, width: number, extra = ''): string {
  if (DEMO.test(url)) return width <= 480 ? url.replace(/-960\.webp$/, '-480.webp') : url;
  if (url.includes(PEXELS)) {
    return `${url.split('?')[0]}?auto=compress&cs=tinysrgb&w=${width}`;
  }
  if (url.includes(UNSPLASH)) {
    return `${url.split('?')[0]}?auto=format&fit=max&q=70&w=${width}`;
  }
  if (!url.includes('res.cloudinary.com') || !url.includes(UPLOAD)) return url;
  const t = ['f_auto', 'q_auto:eco', `w_${width}`, 'c_limit', extra].filter(Boolean).join(',');
  return url.replace(UPLOAD, `${UPLOAD}${t}/`);
}

export function cldSrcSet(url: string, widths: number[]): string | undefined {
  if (DEMO.test(url)) return `${cld(url, 480)} 480w, ${url} 960w`;
  if (!url.includes('res.cloudinary.com') && !url.includes(PEXELS) && !url.includes(UNSPLASH)) return undefined;
  return widths.map((w) => `${cld(url, w)} ${w}w`).join(', ');
}
