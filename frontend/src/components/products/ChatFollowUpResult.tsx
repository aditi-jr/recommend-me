import { ShoppingCart, Star, ExternalLink, Trophy, Package } from "lucide-react";
import { ProductType, ProductItem } from "@/services/api";
import ComboRecommendation from "@/components/products/ComboRecommendation";

interface ChatFollowUpResultProps {
  answerText: string;
  productTypes: ProductType[];
  category?: string;
}

/* ── Helpers ─────────────────────────────────────────────────── */

function parsePrice(priceStr: string): number {
  const num = priceStr.replace(/[^0-9.]/g, "").replace(/,/g, "");
  return parseFloat(num) || 0;
}

/** Detect view mode from answer text keywords */
function detectMode(
  answerText: string,
  productTypes: ProductType[]
): "comparison" | "combo" | "ranked" {
  const lower = answerText.toLowerCase();

  // Combo keywords — takes priority over comparison
  const isCombo =
    lower.includes("combo") ||
    lower.includes("bundle") ||
    lower.includes("essentials") ||
    lower.includes("kit") ||
    lower.includes("setup") ||
    lower.includes("starter") ||
    lower.includes("one pick") ||
    lower.includes("each category") ||
    productTypes.length > 1;

  // Comparison keywords — only applies when single product type
  const isComparison =
    lower.includes("compare") ||
    lower.includes("comparison") ||
    lower.includes(" vs ") ||
    lower.includes("quick comparison");

  if (isCombo) return "combo";
  if (isComparison) return "comparison";
  return "ranked";
}



/* ── Star rating ─────────────────────────────────────────────── */
function StarRating({ rating }: { rating: number | null }) {
  if (!rating) return null;
  return (
    <span className="flex items-center gap-0.5 text-amber-400 text-xs">
      <Star className="h-3 w-3 fill-amber-400" />
      <span className="text-foreground/70">{rating.toFixed(1)}</span>
    </span>
  );
}

/* ── Single product card ─────────────────────────────────────── */
function ProductCard({
  item,
  index,
  isBest,
}: {
  item: ProductItem;
  index: number;
  isBest: boolean;
}) {
  return (
    <div
      className={`relative flex flex-col rounded-xl border bg-card transition-all ${
        isBest
          ? "border-primary/60 shadow-md shadow-primary/10"
          : "border-border/60 hover:border-border"
      } overflow-hidden`}
    >
      {isBest && (
        <div className="absolute top-2 right-2 z-10 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
          <Trophy className="h-2.5 w-2.5" />
          Best Pick
        </div>
      )}
      <div className="absolute top-2 left-2 z-10 h-5 w-5 rounded-full bg-background/80 backdrop-blur-sm border border-border/50 flex items-center justify-center text-[10px] font-bold text-foreground">
        {index + 1}
      </div>
      <div className="h-36 bg-secondary/30 flex items-center justify-center overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.productName}
            className="h-full w-full object-contain p-2"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <Package className="h-10 w-10 text-muted-foreground/30" />
        )}
      </div>
      <div className="flex flex-col gap-2 p-3 flex-1">
        {item.source && (
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            {item.source}
          </span>
        )}
        <p className="text-xs font-semibold text-foreground leading-snug line-clamp-2">
          {item.productName}
        </p>
        {item.shortDescription && (
          <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
            {item.shortDescription}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-bold text-foreground">
              {item.priceInr || "—"}
            </span>
            <StarRating rating={item.rating} />
          </div>
          {item.buyLink && item.buyLink !== "#" && (
            <a
              href={item.buyLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary px-2.5 py-1.5 text-[11px] font-medium transition-colors"
            >
              <ShoppingCart className="h-3 w-3" />
              Buy now
              <ExternalLink className="h-2.5 w-2.5 opacity-60" />
            </a>
          )}
        </div>
        {item.deliveryInfo && (
          <p className="text-[10px] text-emerald-500">{item.deliveryInfo}</p>
        )}
      </div>
    </div>
  );
}

/* ── COMPARISON VIEW ─────────────────────────────────────────── */
function ComparisonView({
  items,
  answerText,
}: {
  items: ProductItem[];
  answerText: string;
}) {
  const bestIdx = 0;

  return (
    <div className="space-y-4">
      <div
        className="grid gap-3"
        style={{
          gridTemplateColumns: `repeat(${Math.min(items.length, 3)}, 1fr)`,
        }}
      >
        {items.map((item, i) => (
          <ProductCard
            key={item.productName + i}
            item={item}
            index={i}
            isBest={i === bestIdx}
          />
        ))}
      </div>

      {items.length >= 2 && (
        <div className="rounded-xl border border-border/60 overflow-hidden">
          <div className="px-4 py-2.5 bg-secondary/40 border-b border-border/40">
            <h4 className="text-xs font-semibold text-foreground">
              Quick Comparison
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border/30">
                  <th className="text-left px-4 py-2 text-muted-foreground font-medium w-28">
                    Model
                  </th>
                  <th className="text-right px-3 py-2 text-muted-foreground font-medium">
                    Price
                  </th>
                  <th className="text-right px-3 py-2 text-muted-foreground font-medium">
                    Rating
                  </th>
                  {items[0]?.source && (
                    <th className="text-right px-3 py-2 text-muted-foreground font-medium">
                      Store
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr
                    key={item.productName + i}
                    className={`border-b border-border/20 last:border-0 ${
                      i === bestIdx ? "bg-primary/5" : ""
                    }`}
                  >
                    <td className="px-4 py-2 font-medium text-foreground max-w-[140px]">
                      <span className="line-clamp-1">{item.productName}</span>
                      {i === bestIdx && (
                        <span className="ml-1 text-primary text-[10px]">
                          ★ Best
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right text-foreground font-semibold">
                      {item.priceInr || "—"}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {item.rating ? (
                        <span className="text-amber-400">{item.rating}★</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    {item.source && (
                      <td className="px-3 py-2 text-right text-muted-foreground">
                        {item.source}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {items[bestIdx] && (
        <div className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3">
          <Trophy className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-foreground">
              Best Overall Pick
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {items[bestIdx].productName}
              {items[bestIdx].priceInr ? ` — ${items[bestIdx].priceInr}` : ""}
              {items[bestIdx].shortDescription
                ? ` — ${items[bestIdx].shortDescription.slice(0, 80)}`
                : ""}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── RANKED / DEFAULT VIEW ───────────────────────────────────── */
function RankedView({ items }: { items: ProductItem[] }) {
  return (
    <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
      {items.map((item, i) => (
        <ProductCard
          key={item.productName + i}
          item={item}
          index={i}
          isBest={i === 0}
        />
      ))}
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────────── */
export default function ChatFollowUpResult({
  answerText,
  productTypes,
  category,
}: ChatFollowUpResultProps) {
  if (!productTypes || productTypes.length === 0) return null;

  const mode = detectMode(answerText, productTypes);
  const allItems = productTypes.flatMap((pt) => pt.productItems);

  if (allItems.length === 0) return null;

  // ── Combo mode ───────────────────────────────────────────────
  // ComboRecommendation always picks productItems[0] from each productType
  // (the best pick per category) and renders the full summary + specs layout.
  if (mode === "combo") {
    return (
      <ComboRecommendation productTypes={productTypes} category={category} />
    );
  }

  // ── Comparison ───────────────────────────────────────────────
  if (mode === "comparison") {
    return <ComparisonView items={allItems} answerText={answerText} />;
  }

  // ── Ranked (default) ─────────────────────────────────────────
  return <RankedView items={allItems} />;
}