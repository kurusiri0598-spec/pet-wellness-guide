import { BookOpenCheck } from "lucide-react";
import { TRUSTED_RESOURCES } from "../../content/trusted-resources";

/** Trusted resources tab: links to veterinary organizations the assistant leans on. */
export function Resources() {
  return (
    <div>
      <div className="clay-inset mb-6 p-5 text-sm leading-relaxed text-muted-foreground">
        These organizations publish trusted, science-based guidance that our assistant leans on. Browse them for
        deeper reading — and remember, this site is educational only.
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TRUSTED_RESOURCES.map((resource) => (
          <a
            key={resource.url}
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`clay-sm block p-6 transition-transform hover:-translate-y-1 ${resource.tint}`}
          >
            <div className="flex items-start justify-between gap-3">
              <BookOpenCheck className="size-6 text-[var(--clay-deep)]" />
              <span className="clay-pill bg-white/70 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[var(--clay-deep)] uppercase">
                Trusted source
              </span>
            </div>
            <p className="mt-3 font-extrabold text-[var(--clay-deep)]">{resource.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--clay-deep)]/75">{resource.blurb}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
