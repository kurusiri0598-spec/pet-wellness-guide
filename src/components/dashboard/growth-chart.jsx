import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PawPrint, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "../ui/button";
import { formatShortDate } from "../../lib/dates";

/** Weight line chart built from the pet's "weight" health records. */
export function GrowthChart({ records }) {
  const points = useMemo(
    () =>
      records
        .filter((record) => record.recordType === "weight" && typeof record.weightValueKg === "number")
        .sort((a, b) => a.recordDate.localeCompare(b.recordDate))
        .map((record) => ({
          date: record.recordDate,
          label: formatShortDate(record.recordDate),
          weight: record.weightValueKg,
        })),
    [records],
  );

  if (points.length === 0) {
    return (
      <div className="clay-inset flex flex-col items-center justify-center gap-3 p-10 text-center">
        <PawPrint size={40} className="text-[var(--clay-lilac)]" />
        <p className="text-sm font-bold text-[var(--clay-deep)]">No weigh-ins yet</p>
        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
          Add a <span className="font-bold">Weight</span> record in the Health records tab and your pet's growth curve
          appears here.
        </p>
      </div>
    );
  }

  const first = points[0];
  const last = points[points.length - 1];
  const change = points.length > 1 ? +(last.weight - first.weight).toFixed(2) : 0;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-black text-[var(--clay-deep)]">{last.weight} kg</span>
          {points.length > 1 && (
            <span
              className={`clay-pill px-2.5 py-1 text-xs font-bold ${
                change > 0
                  ? "bg-[var(--clay-blue)] text-[var(--clay-deep)]"
                  : change < 0
                    ? "bg-[var(--clay-sun)] text-[var(--clay-deep)]"
                    : "bg-[var(--clay-green)] text-[var(--clay-deep)]"
              }`}
            >
              <TrendingUp className="mr-1 inline size-3.5" />
              {change > 0 ? "+" : ""}
              {change} kg over {points.length} weigh-ins
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">Latest: {last.label}</span>
      </div>

      <div className="mt-4 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
            <CartesianGrid strokeDasharray="4 6" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--muted-foreground)", fontSize: 11, fontWeight: 700 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={["auto", "auto"]}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11, fontWeight: 700 }}
              axisLine={false}
              tickLine={false}
              unit=" kg"
            />
            <Tooltip
              cursor={{ stroke: "var(--clay-lilac)", strokeWidth: 2 }}
              contentStyle={{
                background: "var(--card)",
                border: "none",
                borderRadius: "1rem",
                boxShadow: "6px 8px 18px oklch(0.62 0.08 45 / 18%)",
                fontWeight: 700,
                fontSize: 12,
              }}
              labelStyle={{ color: "var(--muted-foreground)" }}
              formatter={(value) => [`${value} kg`, "Weight"]}
            />
            <Line
              type="monotone"
              dataKey="weight"
              stroke="var(--primary)"
              strokeWidth={4}
              strokeLinecap="round"
              dot={{ r: 5, fill: "var(--card)", stroke: "var(--primary)", strokeWidth: 3 }}
              activeDot={{ r: 7, fill: "var(--primary)", stroke: "var(--card)", strokeWidth: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** Placeholder shown in place of a Pro-only feature on the Free plan. */
export function ProFeatureNotice({ feature }) {
  const navigate = useNavigate();
  return (
    <div className="clay-inset flex flex-col items-center gap-3 p-8 text-center">
      <span className="clay-pill clay-butter flex items-center gap-1 px-4 py-1.5 text-xs font-black text-[var(--clay-deep)]">
        <Sparkles className="size-3.5" /> PRO
      </span>
      <p className="text-sm font-bold text-[var(--clay-deep)]">{feature} is a Pro feature</p>
      <p className="max-w-xs text-xs text-muted-foreground">
        Upgrade to unlock it — plus unlimited pets and unlimited AI questions.
      </p>
      <Button
        onClick={() => navigate("/billing")}
        className="clay-btn clay-peach mt-1 border-0 px-5 font-bold text-primary-foreground"
      >
        Upgrade to Pro
      </Button>
    </div>
  );
}
