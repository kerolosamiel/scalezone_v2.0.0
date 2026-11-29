export default function ResultPart({ title, children }) {
  return (
    <div className="flex flex-col gap-24 w-full">
      {title && <h2 className="text-[1.4rem] tracking-[6%] text-primary">{title}</h2>}

      {children}
    </div>
  );
}
