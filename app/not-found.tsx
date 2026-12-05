import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#070707] text-[#F4F1EA] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#E8552E] mb-3">
        Error 404
      </p>
      <h1 className="font-serif text-5xl sm:text-6xl tracking-tight mb-4">
        Page <span className="italic text-[#E8552E]">not found</span>
      </h1>
      <p className="text-sm sm:text-base text-[#8E8880] max-w-md mb-8">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-full text-sm font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors"
        style={{ textDecoration: 'none' }}
      >
        Back to Portfolio
      </Link>
    </main>
  );
}
