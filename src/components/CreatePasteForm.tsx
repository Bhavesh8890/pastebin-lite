'use client';

import { useState } from 'react';

export default function CreatePasteForm() {
    const [content, setContent] = useState('');
    const [ttl, setTtl] = useState<string>(''); // string to handle select/input
    const [maxViews, setMaxViews] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState<{ url: string } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) {
            setError('Content cannot be empty');
            return;
        }

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const payload: any = { content };
            if (ttl) payload.ttl_seconds = parseInt(ttl, 10);
            if (maxViews) payload.max_views = parseInt(maxViews, 10);

            const res = await fetch('/api/pastes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to create paste');

            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card animate-fade-in">
            {result ? (
                <div style={{ textAlign: 'center' }}>
                    <h2 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Paste Created Successfully!</h2>
                    <p>Share this URL:</p>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
                        <input
                            readOnly
                            value={result.url}
                            onClick={(e) => e.currentTarget.select()}
                            style={{ marginBottom: 0, textAlign: 'center' }}
                        />
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(result.url);
                                alert('Copied!');
                            }}
                        >
                            Copy
                        </button>
                    </div>
                    <button
                        onClick={() => {
                            setResult(null);
                            setContent('');
                            setTtl('');
                            setMaxViews('');
                        }}
                        style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-main)' }}
                    >
                        Create Another
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label htmlFor="content">Paste Content</label>
                        <textarea
                            id="content"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Paste your text here..."
                            required
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div>
                            <label htmlFor="ttl">Expiration (Optional)</label>
                            <select
                                id="ttl"
                                value={ttl}
                                onChange={(e) => setTtl(e.target.value)}
                            >
                                <option value="">Never</option>
                                <option value="60">1 Minute</option>
                                <option value="600">10 Minutes</option>
                                <option value="3600">1 Hour</option>
                                <option value="86400">1 Day</option>
                                <option value="604800">1 Week</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="views">Max Views (Optional)</label>
                            <input
                                id="views"
                                type="number"
                                min="1"
                                placeholder="Unlimited"
                                value={maxViews}
                                onChange={(e) => setMaxViews(e.target.value)}
                            />
                        </div>
                    </div>

                    {error && <span className="error-msg">{error}</span>}

                    <button type="submit" disabled={loading} style={{ width: '100%' }}>
                        {loading ? 'Creating...' : 'Create Paste'}
                    </button>
                </form>
            )}
        </div>
    );
}
