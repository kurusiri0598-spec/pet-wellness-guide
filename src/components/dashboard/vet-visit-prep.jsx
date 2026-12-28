import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { PawPrint } from "lucide-react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { PET_PHOTOS, PetPhoto } from "../pet-photo";
import { VET_QUESTIONS } from "../../content/assistant";
import { ageLabel, formatFullDate } from "../../lib/dates";

/** One-page printable summary of a pet's profile, vaccines, diet and history for the vet. */
export function VetVisitPrep({ pet, vaccinations, records, open, onOpenChange }) {
  const navigate = useNavigate();
  const age = ageLabel(pet.birthday);
  const weights = records
    .filter((record) => record.recordType === "weight" && typeof record.weightValueKg === "number")
    .sort((a, b) => b.recordDate.localeCompare(a.recordDate));
  const weight = typeof pet.weightKg === "number" ? pet.weightKg : weights[0]?.weightValueKg;
  const recent = records.slice(0, 5);
  const diet = [
    [pet.foodBrand, pet.foodProduct].filter(Boolean).join(" · ") || null,
    pet.foodType ? `${pet.foodType} food` : null,
    pet.dailyAmountG ? `${pet.dailyAmountG} g/day` : null,
    pet.mealsPerDay ? `${pet.mealsPerDay} meals/day` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const goToAssistant = () => {
    onOpenChange(false);
    toast.info("Opening the AI assistant to help build your question list…");
    navigate("/dashboard");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="clay max-h-[90vh] overflow-y-auto border-0 p-8 sm:max-w-2xl">
        <DialogHeader className="print:hidden">
          <DialogTitle className="flex items-center gap-3 text-2xl font-extrabold">
            <PetPhoto
              src={pet.species === "dog" ? PET_PHOTOS.dogGolden : PET_PHOTOS.catTabby}
              alt=""
              className="size-11 shrink-0"
            />
            Vet visit prep — {pet.name}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            A one-page summary to bring along. Print it or keep it on your phone during the visit.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 flex flex-col gap-5 rounded-2xl bg-[var(--card)] p-6 text-sm leading-relaxed">
          <section>
            <h3 className="flex items-center gap-2 text-xs font-black tracking-wide text-[var(--clay-deep)] uppercase">
              <PawPrint size={18} className="text-[var(--clay-sun)]" /> Profile
            </h3>
            <p className="mt-2 text-[var(--clay-deep)]">
              <span className="font-extrabold">{pet.name}</span>
              {pet.species ? ` · ${pet.species === "dog" ? "Dog" : "Cat"}` : ""}
              {pet.breed ? ` · ${pet.breed}` : ""}
              {age ? ` · ${age}` : ""}
              {typeof weight === "number" ? ` · ${weight} kg` : ""}
            </p>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-xs font-black tracking-wide text-[var(--clay-deep)] uppercase">
              <PawPrint size={18} className="text-[var(--clay-green)]" /> Vaccinations
            </h3>
            {vaccinations.length === 0 ? (
              <p className="mt-2 text-muted-foreground">None logged yet — ask the vet what's due.</p>
            ) : (
              <ul className="mt-2 flex flex-col gap-1.5">
                {vaccinations.slice(0, 8).map((vaccine) => (
                  <li key={vaccine._id} className="flex flex-wrap justify-between gap-2">
                    <span className="font-bold text-[var(--clay-deep)]">{vaccine.vaccineName}</span>
                    <span className="text-muted-foreground">
                      {formatFullDate(vaccine.dateGiven)}
                      {vaccine.nextDueDate ? ` → next due ${formatFullDate(vaccine.nextDueDate)}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-xs font-black tracking-wide text-[var(--clay-deep)] uppercase">
              <PawPrint size={18} className="text-[var(--clay-blue)]" /> Diet
            </h3>
            <p className="mt-2 text-[var(--clay-deep)]">
              {diet || "Not recorded yet — mention what they eat at home."}
            </p>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-xs font-black tracking-wide text-[var(--clay-deep)] uppercase">
              <PawPrint size={18} className="text-[var(--clay-pink)]" /> Recent history
            </h3>
            {recent.length === 0 ? (
              <p className="mt-2 text-muted-foreground">No health records logged yet.</p>
            ) : (
              <ul className="mt-2 flex flex-col gap-1.5">
                {recent.map((record) => (
                  <li key={record._id} className="text-[var(--clay-deep)]">
                    <span className="font-bold">{formatFullDate(record.recordDate)}</span> — {record.title}
                    {record.details ? `: ${record.details}` : ""}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-xs font-black tracking-wide text-[var(--clay-deep)] uppercase">
              <PawPrint size={18} className="text-[var(--clay-lilac)]" /> Questions to ask
            </h3>
            <ul className="mt-2 flex list-inside list-disc flex-col gap-1 text-[var(--clay-deep)]">
              {VET_QUESTIONS.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs italic text-muted-foreground">
              Tip: add breed- or age-specific questions with the AI assistant before you go.
            </p>
          </section>

          <p className="border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
            Generated by Pet Wellness Guide · educational summary only, not veterinary advice.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 print:hidden">
          <Button
            onClick={() => window.print()}
            className="clay-btn clay-peach flex-1 border-0 font-bold text-primary-foreground"
          >
            Print / save as PDF
          </Button>
          <Button variant="outline" onClick={goToAssistant} className="clay-sm border-0 bg-[var(--card)] font-bold">
            Build questions with AI
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
