import Link from "next/link";

interface Props {
  title: string;
  subtitle?: string;
  href: string;
  accent?: string;
}

export default function CollectionCard({ title, subtitle, href, accent }: Props) {
  return (
    <Link
      href={href}
      className="group block rounded-lg border border-slate-100 bg-white p-4 hover:shadow-lg transition-shadow"
    >
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-md flex items-center justify-center text-white font-bold ${accent || "bg-rose-400"}`}>
          {title.charAt(0)}
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
      </div>
    </Link>
  );
}
