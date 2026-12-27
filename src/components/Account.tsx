'use client';
import { useEffect, useState } from 'react';
import { Button, Plate } from '@/components/ui';
import { useApp } from '@/lib/app';
import { vault } from '@/lib/crypto';
import { client, supabaseWire } from '@/lib/supabase';
import { sealedRemote } from '@/lib/sync';
/** Only shown when a hosted database is configured. The passphrase is never stored or sent. */
export function Account() {
  const { attach, sync } = useApp(), [user, setUser] = useState<string | null | undefined>(undefined), [mail, setMail] = useState(''), [code, setCode] = useState(''), [sentTo, setSent] = useState(''), [pass, setPass] = useState(''), [msg, setMsg] = useState(''), [sure, setSure] = useState(false);
  useEffect(() => { let off = () => {}; void client().then(async (c) => { setUser((await c.auth.getUser()).data.user?.id ?? null); off = c.auth.onAuthStateChange((_, s) => setUser(s?.user.id ?? null)).data.subscription.unsubscribe; }).catch(() => setUser(null)); return () => off(); }, []);
  const run = async (f: () => Promise<string>) => { setMsg(''); try { setMsg(await f()); } catch (e) { setMsg(e instanceof Error ? e.message : 'That did not work.'); } };
  return <Plate title="Online copy">{user === undefined ? <p>Checking your sign-in.</p> : user === null ? <>
    <p>Sign in to keep an encrypted copy for your other devices.</p>
    {!sentTo ? <form className="inline" onSubmit={(e) => { e.preventDefault(); void run(async () => { const { error } = await (await client()).auth.signInWithOtp({ email: mail }); if (error) throw error; setSent(mail); return 'A sign-in code is on its way.'; }); }}><label htmlFor="mail">Email</label><input id="mail" type="email" required autoComplete="email" value={mail} onChange={(e) => setMail(e.target.value)} /><Button type="submit" look="solid">Send a code</Button></form>
      : <form className="inline" onSubmit={(e) => { e.preventDefault(); void run(async () => { const { error } = await (await client()).auth.verifyOtp({ email: sentTo, token: code.trim(), type: 'email' }); if (error) throw error; return ''; }); }}><label htmlFor="code">Code from the email</label><input id="code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} /><Button type="submit" look="solid">Sign in</Button></form>}</> : <>
    {sync.state === 'off' && <form className="inline" onSubmit={(e) => { e.preventDefault(); void run(async () => { attach(sealedRemote(supabaseWire(await client()), await vault(pass, user))); setPass(''); return ''; }); }}><label htmlFor="pass">Passphrase for your records, 12 characters or more</label><input id="pass" type="password" minLength={12} required autoComplete="off" value={pass} onChange={(e) => setPass(e.target.value)} /><Button type="submit" look="solid">Unlock</Button><p className="muted">Your records are encrypted with it on this device. If you forget it, the online copy cannot be opened by anyone.</p></form>}
    {sync.state === 'failed' && <p className="err">If this is a new device, check that the passphrase is the same one.</p>}
    <div className="row"><Button onClick={() => run(async () => { attach(null); await (await client()).auth.signOut(); return 'Signed out. Records stay on this device.'; })}>Sign out</Button>{sure ? <><Button look="solid" onClick={() => run(async () => { const c = await client(), { error } = await c.rpc('delete_account'); if (error) throw error; attach(null); await c.auth.signOut(); setSure(false); return 'The account and its online copy were deleted.'; })}>Yes, delete the account</Button><Button onClick={() => setSure(false)}>Keep it</Button></> : <Button onClick={() => setSure(true)}>Delete account</Button>}</div></>}
    <p role="status">{msg}</p></Plate>;
}
