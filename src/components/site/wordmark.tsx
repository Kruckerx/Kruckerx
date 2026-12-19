export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-2 leading-none ${className}`}>
      <span className="display text-[1.9rem] tracking-[-0.04em] text-cream">
        i<span className="text-ember">F</span>ome
      </span>
      <span className="serif hidden text-[1.05rem] italic text-cream/70 sm:inline">Premium Burger</span>
    </span>
  );
}
