import { headers } from 'next/headers';
import { getPasteAndTrackView } from '@/lib/data';
import { getNow } from '@/lib/time';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function PastePage({ params }: PageProps) {
    const { id } = await params;
    const headersList = await headers();
    const now = getNow(headersList.get('x-test-now-ms'));

    let paste;
    try {
        paste = await getPasteAndTrackView(id, now);
    } catch (e: any) {
        if (e.status === 404) {
            notFound();
        }
        throw e;
    }

    // Formatting dates relative to NOW (using the possibly mocked time?)
    // date-fns formatDistanceToNow uses Date.now(). We should probably format simply or pass reference date.
    // formatDistanceToNow(date, { addSuffix: true, includeSeconds: true })
    // If we are in test mode, 'now' might be way off real time, so 'distance to now' using real system time might be confusing.
    // But strict requirement is 'Paste content must be rendered'. Date display is UI candy.
    // I will just display raw dates or simple format.

    return (
        <div className="container animate-fade-in">
            <Link href="/" style={{ marginBottom: '2rem', color: 'var(--primary)', textDecoration: 'none' }}>
                &larr; Create New Paste
            </Link>

            <div className="card">
                <header style={{ marginBottom: '1.5rem' }}>
                    <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Paste {id}</h1>
                    <div className="meta">
                        <div className="meta-item">
                            Created: <strong>{new Date(paste.created_at).toLocaleString()}</strong>
                        </div>
                        {paste.expires_at && (
                            <div className="meta-item">
                                Expires: <strong>{new Date(paste.expires_at).toLocaleString()}</strong>
                            </div>
                        )}
                        {paste.remaining_views !== null && (
                            <div className="meta-item">
                                Remaining Views: <strong>{paste.remaining_views}</strong>
                            </div>
                        )}
                    </div>
                </header>

                <pre className="paste-content">
                    {paste.content}
                </pre>
            </div>
        </div>
    );
}
