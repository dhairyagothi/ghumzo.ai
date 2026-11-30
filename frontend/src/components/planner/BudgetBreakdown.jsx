"use client";

export default function BudgetBreakdown({ trip }) {
  if (!trip?.budgetBreakdown) return null;

  const { total, perPerson, categories } = trip.budgetBreakdown;

  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-extrabold text-ink">
            Estimated Budget Breakdown
          </h3>
          <p className="text-xs text-ink-soft">
            Estimated split for {trip.travellers}{" "}
            {trip.travellers === 1 ? "traveller" : "travellers"}
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-xl font-extrabold text-ink">
            ₹{total.toLocaleString("en-IN")}
          </p>
          <p className="text-xs font-semibold text-accent-deep">
            ₹{perPerson.toLocaleString("en-IN")} per person
          </p>
        </div>
      </div>

      {/* Horizontal stacked bar */}
      <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-cream">
        {categories.map((cat) => {
          const pct = Math.max(3, Math.round((cat.amount / total) * 100));
          return (
            <div
              key={cat.key}
              title={`${cat.label}: ₹${cat.amount.toLocaleString("en-IN")} (${pct}%)`}
              style={{ width: `${pct}%`, backgroundColor: cat.color }}
              className="h-full transition-all duration-300"
            />
          );
        })}
      </div>

      {/* Category rows */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {categories.map((cat) => {
          const pct = Math.round((cat.amount / total) * 100);
          return (
            <div
              key={cat.key}
              className="flex items-center justify-between rounded-2xl bg-cream/70 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="text-xs font-bold text-ink">{cat.label}</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-extrabold text-ink">
                  ₹{cat.amount.toLocaleString("en-IN")}
                </span>
                <span className="ml-1.5 text-[11px] text-ink-soft">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
