export function Card({
  title,
  children,
  className = "",
}: {
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex flex-col gap-4 rounded-[22px] border border-line bg-warm p-5 ${className}`}>
      {title && <h2 className="font-slab text-2xl font-bold leading-tight">{title}</h2>}
      {children}
    </section>
  );
}
