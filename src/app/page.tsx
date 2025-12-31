import CreatePasteForm from '@/components/CreatePasteForm';

export default function Home() {
  return (
    <main className="container">
      <header style={{ textAlign: 'center', marginBottom: '3rem', paddingTop: '2rem' }}>
        <h1>Pastebin Lite</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Share text securely with optional time and view limits.
        </p>
      </header>

      <CreatePasteForm />
    </main>
  );
}
