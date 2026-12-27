import Link from 'next/link';
export default function NotFound() { return <div className="page"><h1>Nothing here</h1><p className="lead">This page does not exist.</p><p><Link href="/" className="btn btn-solid">Go to today</Link></p></div>; }
