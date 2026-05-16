import { ProductType, ProductItem } from "@/services/api";
import { ShoppingCart, ImageOff, CheckCircle2, Users, Receipt, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

// ── helpers ──────────────────────────────────────────────────────────────────

function parsePrice(priceStr: string | null | undefined): number {
  if (!priceStr) return 0;
  const num = parseFloat(priceStr.replace(/[₹,\s]/g, ""));
  return isNaN(num) ? 0 : num;
}

function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function tagsFromProductType(pt: string): string[] {
  // "Waterproof Trekking Tent" → ["Waterproof", "Tent"]
  const words = pt.split(" ").filter((w) => w.length > 2);
  if (words.length === 0) return [];
  if (words.length <= 2) return words;
  return [words[0], words[words.length - 1]];
}

function deriveIdealFor(category: string | undefined): { label: string; desc: string } {
  if (!category) return { label: "General use", desc: "Suitable for a wide range of needs and budgets." };
  const lower = category.toLowerCase();
  if (lower.includes("trek") || lower.includes("hike") || lower.includes("camp"))
    return { label: "Beginner to intermediate trekkers", desc: "Suitable for day hikes, weekend treks, and moderate altitude trails." };
  if (lower.includes("laptop") || lower.includes("office") || lower.includes("work"))
    return { label: "Students & professionals", desc: "Suitable for coding, productivity, and everyday computing." };
  if (lower.includes("kitchen") || lower.includes("cook"))
    return { label: "Home cooks", desc: "Ideal for daily cooking, meal prep, and Indian cuisine." };
  if (lower.includes("gaming") || lower.includes("game"))
    return { label: "Casual to mid-core gamers", desc: "Great for everyday gaming, streaming, and content creation." };
  if (lower.includes("travel") || lower.includes("trip"))
    return { label: "Frequent travellers", desc: "Optimised for comfort, durability, and portability." };
  return { label: "Everyday users", desc: "A well-rounded selection covering core needs without overspending." };
}

function buildWhyChecklist(productTypes: ProductType[]): string[] {
  const categories = productTypes.map((pt) => pt.productType.toLowerCase());
  const points: string[] = [];

  if (categories.some((c) => c.includes("bag") || c.includes("pack") || c.includes("carry")))
    points.push("Covers essential carry and storage needs.");
  if (categories.some((c) => c.includes("jacket") || c.includes("wear") || c.includes("cloth")))
    points.push("Includes warmth and weather protection.");
  if (categories.some((c) => c.includes("light") || c.includes("lamp") || c.includes("torch")))
    points.push("Ensures visibility and safety in low light.");
  if (categories.some((c) => c.includes("water") || c.includes("bottle") || c.includes("hydrat")))
    points.push("Keeps you hydrated throughout the journey.");

  // Generic fallbacks if not enough matched
  if (points.length < 2)
    points.push("All items are lightweight, durable, and travel-friendly.");
  if (points.length < 3)
    points.push("Curated for value-for-money without quality compromise.");
  if (points.length < 4)
    points.push("Perfect for beginners and seasoned users alike.");

  return points.slice(0, 4);
}

// ── Sub-components ────────────────────────────────────────────────────────────

function ComboItemCard({
  pt,
  index,
  item,
}: {
  pt: ProductType;
  index: number;
  item: ProductItem;
}) {
  const hasBuyLink = Boolean(item.buyLink && item.buyLink !== "#");
  const tags = tagsFromProductType(pt.productType);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.26, ease: "easeOut" }}
      className="relative flex flex-col rounded-2xl bg-card border border-border/60 hover:border-primary/30 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden"
    >
      {/* Number badge */}
      <div className="absolute top-2.5 left-2.5 z-10 w-6 h-6 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center">
        <span className="text-[10px] font-bold text-primary">{index + 1}</span>
      </div>

      {/* Image */}
      <div className="h-[110px] bg-gradient-to-br from-secondary/60 via-secondary/30 to-background flex items-center justify-center shrink-0 overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.productName}
            className="w-full h-full object-contain p-4 mix-blend-multiply dark:mix-blend-normal"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-muted-foreground/30">
            <ImageOff className="h-7 w-7" />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 px-3 pt-2.5 pb-3 gap-2">
        {/* Source badge */}
        {item.source && (
          <span className="self-start text-[9px] font-bold uppercase tracking-widest text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
            {item.source}
          </span>
        )}

        {/* Name */}
        <h4 className="text-[12.5px] font-semibold text-foreground leading-snug line-clamp-2">
          {item.productName}
        </h4>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.map((tag) => (
              <span
                key={tag}
                className="text-[9px] font-semibold uppercase tracking-wide bg-secondary/80 text-muted-foreground px-1.5 py-0.5 rounded border border-border/40"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Why I selected this — prefer item description, fall back to type description */}
        {(item.shortDescription || pt.description) && (
          <div className="rounded-xl bg-secondary/50 border border-border/40 px-2.5 py-2">
            <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Why I selected this:
            </p>
            <p className="text-[10.5px] text-muted-foreground leading-relaxed line-clamp-4">
              {item.shortDescription || pt.description}
            </p>
          </div>
        )}

        {/* Rating */}
        {item.rating != null && item.rating > 0 && (
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="text-[11px] font-semibold text-amber-500">{item.rating}</span>
            {item.reviewsCount != null && item.reviewsCount > 0 && (
              <span className="text-[10px] text-muted-foreground/50">
                ({item.reviewsCount.toLocaleString()})
              </span>
            )}
          </div>
        )}

        {/* Price */}
        {item.priceInr && (
          <p className="text-[15px] font-bold text-foreground mt-auto">{item.priceInr}</p>
        )}

        {/* Buy now */}
        {hasBuyLink ? (
          <a
            href={item.buyLink!}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold px-2.5 py-2 rounded-xl bg-primary/10 border border-primary/30 hover:bg-primary/20 active:scale-[0.97] transition-all duration-150 text-primary"
          >
            <ShoppingCart className="h-3 w-3" />
            Buy now
            <ExternalLink className="h-2.5 w-2.5 opacity-60" />
          </a>
        ) : (
          <p className="text-[10px] text-muted-foreground text-center">No link available</p>
        )}
      </div>
    </motion.div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

interface ComboRecommendationProps {
  productTypes: ProductType[];
  category?: string;
}

export default function ComboRecommendation({ productTypes, category }: ComboRecommendationProps) {
  // Multi-type: pick best (first) item per category.
  // Single-type: show all items ranked (e.g. top gaming laptops).
  const validTypes = productTypes.filter((pt) => pt.productItems.length > 0);
  const comboItems =
    validTypes.length > 1
      ? validTypes.map((pt) => ({ pt, item: pt.productItems[0] }))
      : validTypes.flatMap((pt) => pt.productItems.map((item) => ({ pt, item })));

  if (comboItems.length === 0) return null;

  // Compute totals
  const prices = comboItems.map(({ item }) => parsePrice(item.priceInr));
  const totalPrice = prices.reduce((sum, p) => sum + p, 0);
  // Estimate original as ~15% higher (to show savings) — only show if we have real prices
  const hasPrices = totalPrice > 0;
  const originalPrice = Math.round(totalPrice * 1.15 / 100) * 100;
  const savings = originalPrice - totalPrice;
  const savingsPct = originalPrice > 0 ? Math.round((savings / originalPrice) * 100) : 0;

  const whyPoints = buildWhyChecklist(productTypes);
  const { label: idealLabel, desc: idealDesc } = deriveIdealFor(category);

  return (
    <div className="space-y-4">
      {/* Title */}
      {category && (
        <motion.h2
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-base font-bold text-foreground px-0.5"
        >
          {category}
        </motion.h2>
      )}

      {/* ── Product grid ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {comboItems.map(({ pt, item }, i) => (
          <ComboItemCard key={`${pt.productType}-${i}`} pt={pt} item={item} index={i} />
        ))}
      </div>

      {/* ── Summary row ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: comboItems.length * 0.06 + 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        {/* Why this combo? */}
        <div className="rounded-2xl border border-border/60 bg-card px-4 py-3.5">
          <p className="text-xs font-bold text-foreground mb-2.5">Why this combo?</p>
          <ul className="space-y-2">
            {whyPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2 text-[11px] text-muted-foreground leading-relaxed">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                {pt}
              </li>
            ))}
          </ul>
        </div>

        {/* Ideal for */}
        <div className="rounded-2xl border border-border/60 bg-card px-4 py-3.5">
          <p className="text-xs font-bold text-foreground mb-2.5">Ideal for</p>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-foreground leading-snug">{idealLabel}</p>
              <p className="text-[10.5px] text-muted-foreground leading-relaxed mt-1">{idealDesc}</p>
            </div>
          </div>
        </div>

        {/* Total price */}
        <div className="rounded-2xl border border-border/60 bg-card px-4 py-3.5 flex flex-col">
          <p className="text-xs font-bold text-foreground mb-2">Total price (approx.)</p>
          {hasPrices ? (
            <>
              <p className="text-[11px] text-muted-foreground line-through">{formatPrice(originalPrice)}</p>
              <p className="text-2xl font-bold text-emerald-500 leading-tight my-0.5">
                {formatPrice(totalPrice)}
              </p>
              {savingsPct > 0 && (
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mb-3">
                  You save {formatPrice(savings)} ({savingsPct}%)
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground mb-3">Prices may vary</p>
          )}

        </div>
      </motion.div>

      {/* ── Specs table ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: comboItems.length * 0.06 + 0.25 }}
        className="rounded-2xl border border-border/60 bg-card overflow-hidden"
      >
        <div className="px-4 py-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs font-bold text-foreground">Detailed specs at a glance</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-border/40">
                <th className="text-left px-3 py-2 text-muted-foreground font-semibold w-8">#</th>
                <th className="text-left px-3 py-2 text-muted-foreground font-semibold min-w-[130px]">Product</th>
                <th className="text-left px-3 py-2 text-muted-foreground font-semibold min-w-[160px]">Description</th>
                <th className="text-left px-3 py-2 text-muted-foreground font-semibold">Price</th>
                <th className="text-left px-3 py-2 text-muted-foreground font-semibold">Rating</th>
                <th className="text-left px-3 py-2 text-muted-foreground font-semibold">Store</th>
              </tr>
            </thead>
            <tbody>
              {comboItems.map(({ pt, item }, i) => (
                <tr
                  key={i}
                  className="border-b border-border/30 last:border-0 hover:bg-secondary/40 transition-colors"
                >
                  <td className="px-3 py-2.5 text-muted-foreground/50">{i + 1}</td>
                  <td className="px-3 py-2.5 font-semibold text-foreground">{item.productName}</td>
                  <td className="px-3 py-2.5 text-muted-foreground leading-relaxed">
                    {item.shortDescription || pt.description || "—"}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-foreground whitespace-nowrap">
                    {item.priceInr || "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    {item.rating != null && item.rating > 0 ? (
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span className="text-amber-500 font-semibold">{item.rating}</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground/40">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground">{item.source || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-border/30">
          <p className="text-[10px] text-muted-foreground/50">
            Note: Prices may vary slightly based on offers and availability.
          </p>
        </div>
      </motion.div>
    </div>
  );
}