import * as R from 'react/jsx-runtime';
import { props } from './core';
export type { JSX } from 'react';
export const Fragment = R.Fragment;
type F = (type: never, p: never, key?: string) => React.ReactElement;
// The array is rebuilt after translation, so nested elements are passed as fixed children, not as a list that needs keys.
export const jsx = ((t: unknown, p: Record<string, unknown>, k?: string) => { const q = props(t, p); return (R.jsx as unknown as F)(t as never, q as never, k); });
export const jsxs = ((t: unknown, p: Record<string, unknown>, k?: string) => (R.jsxs as unknown as F)(t as never, props(t, p) as never, k));
