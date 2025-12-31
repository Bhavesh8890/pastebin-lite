import { redis } from '@/lib/redis';
import { Paste } from '@/lib/types';

export class PasteError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

export async function getPasteAndTrackView(id: string, now: number): Promise<Paste> {
    // Fetch the static paste data
    const pasteStr = await redis.get(`paste:${id}`);

    if (!pasteStr) {
        throw new PasteError('Paste not found', 404);
    }

    let paste: Paste;
    try {
        paste = JSON.parse(pasteStr);
    } catch (e) {
        console.error('JSON parse error', e);
        throw new PasteError('Paste corrupted', 500);
    }

    // Check TTL
    if (paste.expires_at !== null && now > paste.expires_at) {
        throw new PasteError('Paste expired', 404);
    }

    // Check Views
    if (paste.max_views !== null) {
        // Atomic decrement
        const remaining = await redis.decr(`paste:${id}:views`);

        if (remaining < 0) {
            // It was already 0 or less.
            // We should probably clean it up or just ignore. 
            // The requirement says "Unavailable cases ... return HTTP 404".
            throw new PasteError('View limit exceeded', 404);
        }

        // Update the object to reflect current state
        paste.remaining_views = remaining;
    }

    return paste;
}
