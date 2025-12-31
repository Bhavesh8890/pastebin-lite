import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { nanoid } from 'nanoid';
import { CreatePasteRequest, Paste } from '@/lib/types';
import { getNow } from '@/lib/time';

export async function POST(request: NextRequest) {
    try {
        const body: CreatePasteRequest = await request.json();

        // Verification
        if (!body.content || typeof body.content !== 'string' || body.content.length === 0) {
            return NextResponse.json({ error: 'Content is required and must be a non-empty string.' }, { status: 400 });
        }

        if (body.ttl_seconds !== undefined && (!Number.isInteger(body.ttl_seconds) || body.ttl_seconds < 1)) {
            return NextResponse.json({ error: 'ttl_seconds must be an integer >= 1' }, { status: 400 });
        }

        if (body.max_views !== undefined && (!Number.isInteger(body.max_views) || body.max_views < 1)) {
            return NextResponse.json({ error: 'max_views must be an integer >= 1' }, { status: 400 });
        }

        const now = getNow(request.headers.get('x-test-now-ms'));
        const id = nanoid(8); // Short ID

        const expiresAt = body.ttl_seconds ? now + body.ttl_seconds * 1000 : null;

        const paste: Paste = {
            id,
            content: body.content,
            created_at: now,
            expires_at: expiresAt,
            max_views: body.max_views || null,
            remaining_views: body.max_views || null, // Initial value logic handled via separate key for atomicity, but stored here for ref
        };

        // Transaction to set data
        const pipeline = redis.multi();

        // Store main object
        pipeline.set(`paste:${id}`, JSON.stringify(paste));

        // Set view counter if needed
        if (body.max_views) {
            pipeline.set(`paste:${id}:views`, body.max_views);
        }

        // Set Expiry if needed (TTL in seconds)
        // We set Redis expiry slightly longer or exact. 
        // Since we handle exact logic in app, Redis expiry is just for cleanup.
        if (body.ttl_seconds) {
            pipeline.expire(`paste:${id}`, body.ttl_seconds);
            if (body.max_views) {
                pipeline.expire(`paste:${id}:views`, body.ttl_seconds);
            }
        }

        await pipeline.exec();

        // Construct URL
        const origin = request.nextUrl.origin;
        const url = `${origin}/p/${id}`;

        return NextResponse.json({ id, url }, { status: 200 });

    } catch (error) {
        console.error('Create paste error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 400 }); // "Invalid input must return 4xx" - catch-all 400 often safer if JSON parse failed
    }
}
