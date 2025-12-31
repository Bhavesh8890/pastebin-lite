export interface Paste {
    id: string;
    content: string;
    created_at: number; // ms since epoch
    expires_at: number | null; // ms since epoch or null
    max_views: number | null; // if null, unlimited
    remaining_views: number | null; // if null, unlimited
}

export interface CreatePasteRequest {
    content: string;
    ttl_seconds?: number; // optional integer >= 1
    max_views?: number; // optional integer >= 1
}

export interface CreatePasteResponse {
    id: string;
    url: string;
}

export interface GetPasteResponse {
    content: string;
    remaining_views: number | null;
    expires_at: string | null; // ISO string
}
