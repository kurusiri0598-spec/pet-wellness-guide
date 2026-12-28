import { useMutation, useQuery } from "convex/react";
import { Bone, LoaderCircle, Minus, Plus, UtensilsCrossed } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { MessageCircleHeart } from "../icons";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { api } from "../../lib/api";
import { todayISO } from "../../lib/dates";
import { DIET_TYPES, FOOD_BRANDS } from "../../content/assistant";

/** Daily diet tab: meal counter for today, last 7 days, saved food and the food form. */
export function DietLog({ pet, onAskAssistant }) {
  const logs = useQuery(api.records.listDietLogs, { petId: pet._id }) ?? [];
  const updateDiet = useMutation(api.pets.updateDiet);
  const upsertDietLog = useMutation(api.records.upsertDietLog);

  const [brand, setBrand] = useState(pet.foodBrand ?? "");
  const [product, setProduct] = useState(pet.foodProduct ?? "");
  const [foodType, setFoodType] = useState(pet.foodType ?? "dry");
  const [grams, setGrams] = useState(pet.dailyAmountG ? String(pet.dailyAmountG) : "");
  const [meals, setMeals] = useState(pet.mealsPerDay ? String(pet.mealsPerDay) : "2");
  const [saving, setSaving] = useState(false);

  const todayLog = logs.find((log) => log.date === todayISO());
  const plannedMeals = pet.mealsPerDay ?? 2;
  const mealsFed = todayLog?.mealsFed ?? 0;
  const progress = plannedMeals ? Math.min(100, Math.round((mealsFed / plannedMeals) * 100)) : 0;

  const lastSevenDays = useMemo(() => {
    const days = [];
    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const key = date.toISOString().slice(0, 10);
      const log = logs.find((entry) => entry.date === key);
      days.push({ date: key, fed: log?.mealsFed ?? 0, planned: log?.plannedMeals ?? plannedMeals });
    }
    return days;
  }, [logs, plannedMeals]);

  const handleSaveDiet = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateDiet({
        petId: pet._id,
        foodBrand: brand.trim() || undefined,
        foodProduct: product.trim() || undefined,
        foodType: foodType || undefined,
        dailyAmountG: grams ? Number(grams) : undefined,
        mealsPerDay: meals ? Number(meals) : undefined,
      });
      toast.success("Diet saved");
    } catch {
      toast.error("Could not save — please try again");
    } finally {
      setSaving(false);
    }
  };

  const handleLogMeal = async () => {
    try {
      await upsertDietLog({
        petId: pet._id,
        date: todayISO(),
        mealsFed: Math.min(mealsFed + 1, plannedMeals),
        plannedMeals,
        gramsFed: pet.dailyAmountG ? Math.round(((mealsFed + 1) / plannedMeals) * pet.dailyAmountG) : undefined,
      });
      if (mealsFed + 1 >= plannedMeals) toast.success(`${pet.name} has finished meals for today 🐾`);
      else toast.success(`Meal ${mealsFed + 1} logged`);
    } catch {
      toast.error("Could not log meal — please try again");
    }
  };

  const handleUndoMeal = async () => {
    try {
      await upsertDietLog({
        petId: pet._id,
        date: todayISO(),
        mealsFed: Math.max(0, mealsFed - 1),
        plannedMeals,
      });
    } catch {
      toast.error("Could not update — please try again");
    }
  };

  const foodName = [pet.foodBrand, pet.foodProduct].filter(Boolean).join(" · ");

  return (
    <div className="flex flex-col gap-6">
      {/* Today's meals */}
      <section className="clay p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold">Today's meals</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {foodName
                ? `${foodName}${pet.dailyAmountG ? ` · ${pet.dailyAmountG} g/day across ${plannedMeals} meals` : ""}`
                : "Set up their food below to start tracking"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Undo meal"
              disabled={mealsFed === 0}
              onClick={handleUndoMeal}
              className="text-muted-foreground"
            >
              <Minus className="size-4" />
            </Button>
            <Button
              onClick={handleLogMeal}
              disabled={mealsFed >= plannedMeals}
              className="clay-btn clay-green h-11 border-0 px-5 font-bold text-[var(--clay-deep)]"
            >
              <UtensilsCrossed className="size-4" />
              {mealsFed >= plannedMeals ? "All fed" : `Log meal ${mealsFed + 1} of ${plannedMeals}`}
            </Button>
          </div>
        </div>

        <div className="clay-inset mt-4 h-4 overflow-hidden p-0">
          <div
            className="h-full rounded-full bg-[var(--clay-green)] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {mealsFed} of {plannedMeals} meals logged today
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold tracking-wide text-muted-foreground uppercase">Last 7 days</span>
          {lastSevenDays.map((day) => (
            <span
              key={day.date}
              title={`${day.date}: ${day.fed} of ${day.planned} meals`}
              className={`clay-pill size-6 ${
                day.fed >= day.planned
                  ? "bg-[var(--clay-green)]"
                  : day.fed > 0
                    ? "bg-[var(--clay-sun)]"
                    : "bg-[var(--muted)]"
              }`}
            />
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* What the pet eats */}
        <section className="clay-sm p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 font-extrabold">
                <Bone className="size-5 text-primary" /> What {pet.name} eats
              </h3>
              {foodName ? (
                <>
                  <p className="mt-3 text-xl font-extrabold text-[var(--clay-deep)]">{foodName}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {pet.foodType && (
                      <span className="clay-pill bg-[var(--clay-blue)] px-3 py-1 text-xs font-bold text-[var(--clay-deep)]">
                        {DIET_TYPES.find((type) => type.value === pet.foodType)?.label}
                      </span>
                    )}
                    {pet.dailyAmountG && (
                      <span className="clay-pill bg-[var(--clay-green)] px-3 py-1 text-xs font-bold text-[var(--clay-deep)]">
                        {pet.dailyAmountG} g/day ({(pet.dailyAmountG / 28.35).toFixed(1)} oz)
                      </span>
                    )}
                    {pet.mealsPerDay && (
                      <span className="clay-pill bg-[var(--clay-sun)] px-3 py-1 text-xs font-bold text-[var(--clay-deep)]">
                        {pet.mealsPerDay} meal{pet.mealsPerDay === 1 ? "" : "s"}/day
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  No food recorded yet. Add their brand and daily amount on the right — it helps the AI assistant give
                  better answers.
                </p>
              )}
            </div>
            {foodName && (
              <button
                type="button"
                onClick={() =>
                  onAskAssistant(
                    `I feed ${pet.name} ${foodName}${pet.dailyAmountG ? `, about ${pet.dailyAmountG} grams per day` : ""}${pet.foodType ? ` (${pet.foodType} food)` : ""}. Is this a good fit, and am I feeding the right amount for their weight and age?`,
                  )
                }
                className="clay-pill clay-pink flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[var(--clay-deep)] transition-transform hover:-translate-y-0.5"
              >
                <MessageCircleHeart className="size-3.5" /> Ask the assistant about this food
              </button>
            )}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Educational note: feeding amounts depend on weight, age, body condition and the specific product — the
            calorie guide on the packaging, plus your vet's advice, is the best baseline.
          </p>
        </section>

        {/* Food form */}
        <form onSubmit={handleSaveDiet} className="clay h-fit p-6">
          <h3 className="flex items-center gap-2 font-extrabold">
            <Plus className="size-5 text-primary" /> {foodName ? "Update food" : "Set up food"}
          </h3>
          <div className="mt-4 flex flex-col gap-3">
            <div>
              <label
                htmlFor="food-brand"
                className="mb-1.5 block text-xs font-bold tracking-wide text-[var(--clay-deep)] uppercase"
              >
                Brand
              </label>
              <Input
                id="food-brand"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                placeholder="e.g. Purina Pro Plan"
                className="clay-inset border-0"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(FOOD_BRANDS[pet.species] ?? []).slice(0, 4).map((brandName) => (
                  <button
                    key={brandName}
                    type="button"
                    onClick={() => setBrand(brandName)}
                    className="clay-pill bg-[var(--clay-blue)] px-2.5 py-1 text-[11px] font-bold text-[var(--clay-deep)]"
                  >
                    {brandName}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label
                htmlFor="food-product"
                className="mb-1.5 block text-xs font-bold tracking-wide text-[var(--clay-deep)] uppercase"
              >
                Product / formula
              </label>
              <Input
                id="food-product"
                value={product}
                onChange={(event) => setProduct(event.target.value)}
                placeholder="e.g. Sensitive Skin & Stomach"
                className="clay-inset border-0"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold tracking-wide text-[var(--clay-deep)] uppercase">
                Food type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {DIET_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setFoodType(type.value)}
                    className={`clay-pill px-3 py-1.5 text-xs font-bold ${
                      foodType === type.value
                        ? "clay-green text-[var(--clay-deep)]"
                        : "bg-[var(--muted)] text-muted-foreground"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="food-amount"
                  className="mb-1.5 block text-xs font-bold tracking-wide text-[var(--clay-deep)] uppercase"
                >
                  Grams per day
                </label>
                <Input
                  id="food-amount"
                  type="number"
                  min="0"
                  value={grams}
                  onChange={(event) => setGrams(event.target.value)}
                  placeholder="e.g. 300"
                  className="clay-inset border-0"
                />
              </div>
              <div>
                <label
                  htmlFor="food-meals"
                  className="mb-1.5 block text-xs font-bold tracking-wide text-[var(--clay-deep)] uppercase"
                >
                  Meals per day
                </label>
                <Input
                  id="food-meals"
                  type="number"
                  min="1"
                  max="6"
                  value={meals}
                  onChange={(event) => setMeals(event.target.value)}
                  className="clay-inset border-0"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={saving}
              className="clay-btn clay-peach mt-1 border-0 font-bold text-primary-foreground"
            >
              {saving ? <LoaderCircle className="size-4 animate-spin" /> : <Bone className="size-4" />}
              Save diet
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
