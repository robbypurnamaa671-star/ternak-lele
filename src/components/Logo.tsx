/** Logo aplikasi: ikan lele bergaya sederhana di atas riak air. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Ternak Lele">
      <rect width="64" height="64" rx="18" fill="#176B45" />
      <path d="M10 44c6 0 6-4 12-4s6 4 12 4 6-4 12-4 6 4 8 4" fill="none" stroke="#3198B5" strokeWidth="3" strokeLinecap="round" />
      <path d="M14 30c6-8 22-11 32-6l6-5v18l-6-5c-10 5-26 2-32-2z" fill="#F7F8F2" />
      <circle cx="22" cy="28" r="1.8" fill="#104A32" />
      <path d="M15 31c-3 1-5 3-6 6M16 29c-3-1-6-1-8 0" stroke="#F7F8F2" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}
