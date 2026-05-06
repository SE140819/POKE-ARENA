import Link from 'next/link';

export default function NotFound() {
  return (
    <main style={{ maxWidth: 600, margin: '0 auto', padding: '4rem 1.25rem', textAlign: 'center' }}>
      <h1>Không tìm thấy Pokemon</h1>
      <p style={{ color: '#6b7280' }}>Pokemon bạn đang tìm không có trong Pokedex này.</p>
      <Link href="/" style={{ color: '#ef4444', fontWeight: 600 }}>← Quay lại Pokedex</Link>
    </main>
  );
}
