import * as R from 'react/jsx-dev-runtime';
import { props } from './core';
export type { JSX } from 'react';
export const Fragment = R.Fragment;
export const jsxDEV = (t: unknown, p: Record<string, unknown>, k: string | undefined, many: boolean, ...rest: unknown[]) => (R.jsxDEV as unknown as (...a: unknown[]) => React.ReactElement)(t, props(t, p), k, many, ...rest);
