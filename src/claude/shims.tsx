/** Stand-ins for the few Next.js pieces the screens use, for the single-page build that runs inside claude.ai. */
import { useSyncExternalStore, type AnchorHTMLAttributes, type ImgHTMLAttributes } from 'react';
// claude.ai keeps #settings for itself.
const toHash = (href: string) => `#${href === '/' ? 'today' : href === '/settings' ? 'my-settings' : href.slice(1).replaceAll('/', '-')}`;
const read = () => { const h = location.hash.slice(1); return !h || h === 'today' ? '/' : h === 'my-settings' ? '/settings' : h.startsWith('planets-') ? `/planets/${h.slice(8)}` : `/${h}`; };
const listen = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
export const usePathname = () => useSyncExternalStore(listen, read);
const router = { push: (href: string) => { location.hash = toHash(href); } };
export const useRouter = () => router;
export function Link({ href, ...p }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) { return <a {...p} href={toHash(href)} />; }
export function Image({ src, fill, priority, sizes: _s, alt, ...p }: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src: { src: string }; fill?: boolean; priority?: boolean }) { return <img {...p} src={src.src} alt={alt} decoding={priority ? 'sync' : 'async'} style={fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%' } : undefined} />; }
export default Link;
