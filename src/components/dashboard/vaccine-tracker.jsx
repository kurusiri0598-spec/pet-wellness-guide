import { useAction, useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { BellRing, BookOpenCheck, LoaderCircle, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { api } from "../../lib/api";
import { daysUntil, formatFullDate, todayISO } from "../../lib/dates";
import { CORE_VACCINES, VACCINE_QUICK_PICKS } from "../../content/vaccines";

/** Does a logged vaccine name match one of the core vaccine entries? */
function matchesCore(name, core) {
  const clean = name.toLowerCase().replace(/[^a-z0-9 ]/g, " ");
  return core.aliases.some((alias) => clean.includes(alias));
}

/** Core vaccine checklist with coverage percentage. */
function CoreCoverage({ pet, vaccinations }) {
  const coreList = CORE_VACCINES[pet.species] ?? [];
  const rows = coreList.map((core) => {
    const logged = vaccinations.find((vaccine) => matchesCore(vaccine.vaccineName, core));
    const due = logged?.nextDueDate ? daysUntil(logged.nextDueDate) : null;
    let status = "missing";
    if (logged) status = due === null ? "ok" : due < 0 ? "overdue" : "ok";
    return { core, logged, due, status };
  });
  const okCount = rows.filter((row) => row.status === "ok").length;
  const percent = coreList.length ? Math.round((okCount / coreList.length) * 100) : 0;
  const missing = rows.filter((row) => row.status === "missing");
  const overdue = rows.filter((row) => row.status === "overdue");

  return (
    <section className="clay p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold">Core vaccine coverage</h2>
          <p className="text-sm text-muted-foreground">
            {okCount} of {coreList.length} core vaccines on record for {pet.name} · AAHA/AAFP reference
          </p>
        </div>
        <span
          className={`clay-pill px-4 py-2 text-sm font-extrabold ${
            percent === 100
              ? "bg-[var(--clay-green)] text-[var(--clay-deep)]"
              : percent >= 50
                ? "bg-[var(--clay-sun)] text-[var(--clay-deep)]"
                : "bg-[var(--clay-pink)] text-[var(--clay-deep)]"
          }`}
        >
          {percent}% covered
        </span>
      </div>

      <div className="clay-inset mt-4 h-4 overflow-hidden p-0">
        <div
          className="h-full rounded-full bg-[var(--clay-green)] transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {rows.map(({ core, due, status }) => (
          <div key={core.name} className="flex items-start justify-between gap-3 rounded-2xl bg-[var(--card)] px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-extrabold">{core.name}</p>
              <p className="text-xs text-muted-foreground">{core.cadence}</p>
            </div>
            <span
              className={`clay-pill shrink-0 px-3 py-1 text-[11px] font-bold ${
                status === "ok"
                  ? "bg-[var(--clay-green)] text-[var(--clay-deep)]"
                  : status === "overdue"
                    ? "bg-[var(--clay-pink)] text-[var(--clay-deep)]"
                    : "bg-[var(--muted)] text-muted-foreground"
              }`}
            >
              {status === "ok"
                ? due === null
                  ? "on record"
                  : due === 0
                    ? "due today"
                    : `due in ${due}d`
                : status === "overdue"
                  ? `${-due}d overdue`
                  : "not logged"}
            </span>
          </div>
        ))}
      </div>

      {(missing.length > 0 || overdue.length > 0) && (
        <div className="clay-inset mt-4 p-4 text-xs leading-relaxed text-muted-foreground">
          <p className="font-bold text-foreground">What's left for {pet.name}:</p>
          <ul className="mt-1.5 list-inside list-disc">
            {missing.map(({ core }) => (
              <li key={core.name}>
                <span className="font-bold text-[var(--clay-deep)]">{core.name}</span> — not logged yet. {core.cadence}.
              </li>
            ))}
            {overdue.map(({ core, due }) => (
              <li key={core.name}>
                <span className="font-bold text-[var(--clay-deep)]">{core.name}</span> — booster overdue by {-due} days.
              </li>
            ))}
          </ul>
          <p className="mt-2">
            Log the shot in the panel on the right after your vet gives it, and coverage updates instantly.
          </p>
        </div>
      )}
    </section>
  );
}

/** Card for the daily vaccine reminder run (Trigger.dev task). */
function Reminders({ petId, petName }) {
  const reminders = useQuery(api.reminders.checkReminders, {});
  const triggerVaccineCheck = useAction(api.triggerTask.triggerVaccineCheck);
  const [running, setRunning] = useState(false);
  const dueForPet = (reminders ?? []).filter((reminder) => reminder.petId === petId);

  const runCheck = async () => {
    setRunning(true);
    try {
      await triggerVaccineCheck({});
      toast.success("Reminder run started — check the Trigger.dev dashboard for the run log", { duration: 6000 });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start the reminder run", { duration: 6000 });
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className="clay bg-[var(--clay-honey)]/60 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-extrabold">
          <BellRing className="size-5 text-primary" /> Vaccine reminders
        </h3>
        <Button
          type="button"
          disabled={running}
          onClick={runCheck}
          className="clay-btn clay-butter border-0 font-bold text-[var(--clay-deep)]"
        >
          {running ? <LoaderCircle className="size-4 animate-spin" /> : <BellRing className="size-4" />}
          Check now
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        A daily check runs every morning at 8:00 AM Eastern and flags shots that are due or overdue. Trigger it manually
        anytime with "Check now".
      </p>
      {dueForPet.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-2">
          {dueForPet.map((item) => (
            <li
              key={`${item.petId}-${item.vaccineName}-${item.nextDueDate}`}
              className="clay-sm flex flex-wrap items-center justify-between gap-2 bg-[var(--card)] px-4 py-3"
            >
              <span className="text-sm font-bold">{item.vaccineName}</span>
              <span
                className={`clay-pill px-3 py-1 text-xs font-bold ${
                  item.daysOverdue > 0
                    ? "bg-[var(--clay-pink)] text-[var(--clay-deep)]"
                    : "bg-[var(--clay-sun)] text-[var(--clay-deep)]"
                }`}
              >
                {item.daysOverdue > 0
                  ? `${item.daysOverdue} day${item.daysOverdue === 1 ? "" : "s"} overdue (was due ${formatFullDate(item.nextDueDate)})`
                  : `Due today (${formatFullDate(item.nextDueDate)})`}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm font-bold text-[var(--clay-deep)]">
          Nothing due for {petName} right now — you're all caught up. 🎉
        </p>
      )}
    </section>
  );
}

/** Vaccinations tab: coverage checklist, reminder run, vaccine list and log form. */
export function VaccineTracker({ pet }) {
  const vaccinations = useQuery(api.records.listVaccinations, { petId: pet._id }) ?? [];
  const addVaccination = useMutation(api.records.addVaccination);
  const removeVaccination = useMutation(api.records.removeVaccination);

  const [name, setName] = useState("");
  const [dateGiven, setDateGiven] = useState(todayISO());
  const [nextDueDate, setNextDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim() || !dateGiven) return;
    setSaving(true);
    try {
      await addVaccination({
        petId: pet._id,
        vaccineName: name.trim(),
        dateGiven,
        nextDueDate: nextDueDate || undefined,
      });
      setName("");
      setNextDueDate("");
      toast.success("Vaccination logged");
    } catch {
      toast.error("Could not save — please try again");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <CoreCoverage pet={pet} vaccinations={vaccinations} />
      <Reminders petId={pet._id} petName={pet.name} />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-3">
          {vaccinations.length === 0 && (
            <div className="clay p-8 text-center text-sm text-muted-foreground">
              No vaccinations logged yet for {pet.name}. Use the panel to add their first one.
            </div>
          )}
          <AnimatePresence initial={false}>
            {vaccinations.map((vaccine) => {
              const days = vaccine.nextDueDate ? daysUntil(vaccine.nextDueDate) : null;
              return (
                <motion.div
                  key={vaccine._id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="clay-sm flex flex-wrap items-center justify-between gap-3 bg-[var(--card)] p-5"
                >
                  <div className="min-w-0">
                    <p className="font-extrabold text-foreground">{vaccine.vaccineName}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Given {formatFullDate(vaccine.dateGiven)}
                      {vaccine.vetName ? ` · ${vaccine.vetName}` : ""}
                      {vaccine.notes ? ` · ${vaccine.notes}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {days !== null && (
                      <span
                        className={`clay-pill px-3 py-1.5 text-xs font-bold ${
                          days < 0
                            ? "bg-[var(--clay-pink)] text-[var(--clay-deep)]"
                            : days <= 30
                              ? "bg-[var(--clay-sun)] text-[var(--clay-deep)]"
                              : "bg-[var(--clay-green)] text-[var(--clay-deep)]"
                        }`}
                      >
                        {days < 0 ? `${-days}d overdue` : days === 0 ? "due today" : `due in ${days}d`}
                      </span>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${vaccine.vaccineName}`}
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => removeVaccination({ id: vaccine._id })}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Log form */}
        <form onSubmit={handleSubmit} className="clay h-fit p-6">
          <h3 className="flex items-center gap-2 font-extrabold">
            <Plus className="size-5 text-primary" /> Log a vaccination
          </h3>
          <div className="mt-4 flex flex-col gap-3">
            <div>
              <label
                htmlFor="vax-name"
                className="mb-1.5 block text-xs font-bold tracking-wide text-[var(--clay-deep)] uppercase"
              >
                Vaccine
              </label>
              <Input
                id="vax-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Rabies"
                className="clay-inset border-0"
                required
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(VACCINE_QUICK_PICKS[pet.species] ?? []).map((pick) => (
                  <button
                    key={pick}
                    type="button"
                    onClick={() => setName(pick)}
                    className="clay-pill bg-[var(--clay-blue)] px-2.5 py-1 text-[11px] font-bold text-[var(--clay-deep)]"
                  >
                    {pick}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label
                htmlFor="vax-given"
                className="mb-1.5 block text-xs font-bold tracking-wide text-[var(--clay-deep)] uppercase"
              >
                Date given
              </label>
              <Input
                id="vax-given"
                type="date"
                value={dateGiven}
                onChange={(event) => setDateGiven(event.target.value)}
                className="clay-inset border-0"
                required
              />
            </div>
            <div>
              <label
                htmlFor="vax-next"
                className="mb-1.5 block text-xs font-bold tracking-wide text-[var(--clay-deep)] uppercase"
              >
                Next due (optional)
              </label>
              <Input
                id="vax-next"
                type="date"
                value={nextDueDate}
                onChange={(event) => setNextDueDate(event.target.value)}
                className="clay-inset border-0"
              />
            </div>
            <Button
              type="submit"
              disabled={saving}
              className="clay-btn clay-peach mt-1 border-0 font-bold text-primary-foreground"
            >
              {saving ? <LoaderCircle className="size-4 animate-spin" /> : <BookOpenCheck className="size-4" />}
              Save vaccination
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
