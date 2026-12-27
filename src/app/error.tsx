'use client';
import { Button, StateNote } from '@/components/ui';
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) { return <div className="page"><h1>Something failed</h1><StateNote state="failed" title="This page could not be shown" action={<Button onClick={reset}>Try again</Button>}>Nothing you entered elsewhere was changed.</StateNote></div>; }
