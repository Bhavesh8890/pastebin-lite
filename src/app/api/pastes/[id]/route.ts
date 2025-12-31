import { NextRequest, NextResponse } from 'next/server';
import { getPasteAndTrackView, PasteError } from '@/lib/data';
import { getNow } from '@/lib/time';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const now = getNow(request.headers.get('x-test-now-ms'));

    try {
        const paste = await getPasteAndTrackView(id, now);
        return NextResponse.json(
            {
                content: paste.content,
                remaining_views: paste.remaining_views,
                expires_at: paste.expires_at ? new Date(paste.expires_at).toISOString() : null,
            },
            { status: 200 }
        );
    } catch (err: any) {
        if (err instanceof PasteError) {
            return NextResponse.json({ error: err.message }, { status: err.status });
        }
        console.error('API Error', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
