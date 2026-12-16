'use client';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="hi">
      <body>
        <main
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div style={{ maxWidth: '28rem', textAlign: 'center' }}>
            <h1>कुछ त्रुटि हुई / Something went wrong</h1>
            <p>एक गंभीर एप्लिकेशन त्रुटि हुई। कृपया पुनः प्रयास करें।</p>
            <button
              type="button"
              onClick={reset}
              style={{
                marginTop: '1rem',
                padding: '0.5rem 1rem',
                cursor: 'pointer',
              }}
            >
              पुनः प्रयास करें / Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
