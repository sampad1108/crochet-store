import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/types/storefront";
import { cn } from "@/lib/utils";

interface CategoryCardProps {
  category: Category;
  aspectClass?: string;
  className?: string;
}

export function CategoryCard({
  category,
  aspectClass = "aspect-[4/5]",
  className,
}: CategoryCardProps) {
  return (
    <Link
      href={`/collections/${category.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]",
        className
      )}
    >
      <div className={cn("relative w-full overflow-hidden", aspectClass)}>
        <Image
          src={category.image}
          alt={category.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2C1F1B]/82 via-[#2C1F1B]/28 to-transparent transition-opacity duration-300 group-hover:opacity-95" />

        <div className="absolute inset-x-0 bottom-0 p-5 text-[var(--bg-ivory)] sm:p-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--bg-ivory)]/88">
            {category.eyebrow}
          </p>
          <div className="mt-1 flex items-end justify-between gap-3">
            <h3 className="font-editorial text-2xl font-normal leading-tight text-[var(--bg-ivory)] sm:text-[1.85rem]">
              {category.name}
            </h3>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--bg-ivory)]/50 bg-[#2C1F1B]/25 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--bg-ivory)]/92">
            {category.description}
          </p>
        </div>
      </div>
    </Link>
  );
}
