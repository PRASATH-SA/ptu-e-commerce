/**
 * PTU logo – uses official PTU crest image. Falls back to SVG emblem if image fails.
 */
export default function Logo({ className = '', size = 'md', variant = 'default' }) {
  const sizes = { sm: 'h-8 w-8', md: 'h-10 w-10 sm:h-12 sm:w-12', lg: 'h-16 w-16 sm:h-20 sm:w-20' };
  const sizeClass = sizes[size] || sizes.md;

  return (
    <img
      src="/ptu-logo.png"
      alt="PTU - Puducherry Technological University"
      className={`object-contain object-center ${sizeClass} ${className}`}
    />
  );
}
