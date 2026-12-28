import { useMutation, useQuery } from "convex/react";
import { BookOpenCheck, PawPrint } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { api } from "../../lib/api";
import { ageLabel, daysUntil, formatFullDate } from "../../lib/dates";
import { AVATAR_EMOJIS } from "../../content/assistant";
import { Cat, Dog } from "lucide-react";

/** Pet avatar: chosen emoji, or a dog / cat icon by species. */
export function PetIcon({ pet, px = 20 }) {
  if (pet.avatar) {
    return (
      <span style={{ fontSize: px, lineHeight: 1 }} role="img" aria-label={`${pet.name}'s avatar`}>
        {pet.avatar}
      </span>
    );
  }
  return pet.species === "dog" ? (
    <Dog style={{ width: px, height: px }} />
  ) : (
    <Cat style={{ width: px, height: px }} />
  );
}

/** Avatar button that opens a small emoji picker. */
function AvatarPicker({ pet, children }) {
  const updatePet = useMutation(api.pets.updatePet);
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          title="Tap to change avatar"
          className="transition-transform hover:scale-105"
        >
          {children}
        </button>
      </DialogTrigger>
      <DialogContent className="clay border-0 p-8 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{pet.name}'s avatar</DialogTitle>
        </DialogHeader>
        <div className="mt-4 flex flex-wrap gap-2">
          {AVATAR_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={async () => {
                try {
                  await updatePet({ petId: pet._id, avatar: emoji });
                  setOpen(false);
                  toast.success("Avatar updated");
                } catch {
                  toast.error("Could not update avatar");
                }
              }}
              className={`clay-pill size-11 text-xl transition-transform hover:scale-110 ${
                pet.avatar === emoji ? "clay-butter" : "bg-[var(--muted)]"
              }`}
            >
              {emoji}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Top card for the selected pet: avatar, name, badges and upcoming vaccines. */
export function PetHeader({ pet, onOpenVaccines }) {
  const vaccinations = useQuery(api.records.listVaccinations, { petId: pet._id }) ?? [];
  const upcoming = useMemo(
    () =>
      vaccinations
        .filter((vaccine) => vaccine.nextDueDate)
        .map((vaccine) => ({ vaccine, days: daysUntil(vaccine.nextDueDate) }))
        .filter(({ days }) => days <= 60)
        .sort((a, b) => a.days - b.days)
        .slice(0, 3),
    [vaccinations],
  );
  const age = ageLabel(pet.birthday);

  return (
    <section className="clay flex flex-col gap-6 p-7 sm:p-9">
      <div className="flex flex-wrap items-center gap-5">
        <AvatarPicker pet={pet}>
          <div
            className={`clay-pill flex size-20 items-center justify-center transition-transform hover:scale-105 ${
              pet.species === "dog" ? "clay-sun" : "clay-lilac"
            }`}
          >
            <PetIcon pet={pet} px={40} />
          </div>
        </AvatarPicker>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-3xl font-extrabold tracking-tight">{pet.name}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {pet.breed && (
              <span className="clay-pill bg-[var(--clay-blue)] px-3 py-1 text-xs font-bold text-[var(--clay-deep)]">
                {pet.breed}
              </span>
            )}
            {age && (
              <span className="clay-pill bg-[var(--clay-green)] px-3 py-1 text-xs font-bold text-[var(--clay-deep)]">
                {age}
              </span>
            )}
            {typeof pet.weightKg === "number" && (
              <span className="clay-pill bg-[var(--clay-sun)] px-3 py-1 text-xs font-bold text-[var(--clay-deep)]">
                {pet.weightKg} kg
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenVaccines}
        className="clay-inset p-4 text-left transition-transform hover:-translate-y-0.5"
      >
        <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-muted-foreground uppercase">
          <BookOpenCheck className="size-4" /> Coming up for {pet.name}
        </p>
        {upcoming.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            No upcoming vaccine dates in the next 60 days. Log one below when it's due.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {upcoming.map(({ vaccine, days }) => (
              <li
                key={vaccine._id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--card)] px-4 py-2.5"
              >
                <span className="text-sm font-bold">{vaccine.vaccineName}</span>
                <span className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{formatFullDate(vaccine.nextDueDate)}</span>
                  <span
                    className={`clay-pill px-3 py-1 text-xs font-bold ${
                      days < 0
                        ? "bg-[var(--clay-pink)] text-[var(--clay-deep)]"
                        : days <= 14
                          ? "bg-[var(--clay-sun)] text-[var(--clay-deep)]"
                          : "bg-[var(--clay-green)] text-[var(--clay-deep)]"
                    }`}
                  >
                    {days < 0 ? `${-days}d overdue` : days === 0 ? "today" : `in ${days}d`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </button>
    </section>
  );
}
