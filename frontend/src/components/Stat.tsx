export function Stat({ value, label, dark, size = "t-stat" }: { value: string; label: string; dark?: boolean; size?: string }) {
  return (
    <div className="text-center">
      <p className={`${size} ${dark ? "text-bg" : "text-navy"}`} data-count>{value}</p>
      <p className={`t-small mt-2 ${dark ? "text-line" : "text-muted"}`}>{label}</p>
    </div>
  );
}
