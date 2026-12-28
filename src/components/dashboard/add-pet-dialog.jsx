import { useMutation } from "convex/react";
import { LoaderCircle, Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { DialogHeader, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";
import { PET_PHOTOS, PetPhoto } from "../pet-photo";
import { api } from "../../lib/api";

const labelClass = "mb-1.5 block text-xs font-bold tracking-wide text-[var(--clay-deep)] uppercase";

function OptionalHint() {
  return <span className="font-normal text-muted-foreground">(optional)</span>;
}

/** Dog / cat picker button inside the add-pet form. */
function SpeciesButton({ active, onClick, tint, art, label, divider }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex flex-col items-center gap-2 py-4 text-sm font-extrabold transition-colors duration-200 ${
        divider ? "border-r-2 border-[var(--card)]" : ""
      } ${
        active ? `${tint} text-[var(--clay-deep)]` : "text-muted-foreground hover:text-[var(--clay-deep)]"
      }`}
    >
      {art}
      {label}
    </button>
  );
}

/** Form shown in the "Add pet" dialog. */
export function AddPetForm({ prefillSpecies, onAdded }) {
  const navigate = useNavigate();
  const addPet = useMutation(api.pets.addPet);
  const [, setSearchParams] = useSearchParams();

  const [name, setName] = useState("");
  const [species, setSpecies] = useState(prefillSpecies ?? "dog");
  const [breed, setBreed] = useState("");
  const [birthday, setBirthday] = useState("");
  const [weight, setWeight] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const petId = await addPet({
        name: name.trim(),
        species,
        breed: breed.trim() || undefined,
        birthday: birthday || undefined,
        weightKg: weight ? Number(weight) : undefined,
      });
      toast.success(`${name.trim()} is all set!`);
      if (petId) setSearchParams({ pet: petId }, { replace: true });
      onAdded();
    } catch (err) {
      if ((err instanceof Error ? err.message : "").includes("FREE_PET_LIMIT")) {
        toast.error("The Free plan includes 1 pet. Upgrade to Pro to add your whole furry family! 💛", {
          duration: 7000,
          action: { label: "See Pro", onClick: () => navigate("/billing") },
        });
      } else {
        toast.error("Could not add pet — please try again");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle className="text-2xl font-extrabold">Add a pet</DialogTitle>
      </DialogHeader>
      <div className="mt-5 flex flex-col gap-4">
        <div>
          <p className="font-script text-2xl leading-tight font-bold text-[var(--clay-deep)]">Who are they?</p>
          <div className="clay-inset mt-2 grid grid-cols-2 overflow-hidden">
            <SpeciesButton
              active={species === "dog"}
              onClick={() => setSpecies("dog")}
              tint="clay-sun"
              divider
              art={<PetPhoto src={PET_PHOTOS.dogGolden} alt="" shape="squircle" className="size-16" />}
              label="Dog"
            />
            <SpeciesButton
              active={species === "cat"}
              onClick={() => setSpecies("cat")}
              tint="clay-lilac"
              art={<PetPhoto src={PET_PHOTOS.catTabby} alt="" shape="squircle" className="size-16" />}
              label="Cat"
            />
          </div>
        </div>
        <div>
          <label htmlFor="pet-name" className={labelClass}>
            Name
          </label>
          <Input
            id="pet-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Biscuit"
            className="clay-inset border-0"
            required
            autoFocus
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pet-breed" className={labelClass}>
              Breed <OptionalHint />
            </label>
            <Input
              id="pet-breed"
              value={breed}
              onChange={(event) => setBreed(event.target.value)}
              placeholder="e.g. Beagle"
              className="clay-inset border-0"
            />
          </div>
          <div>
            <label htmlFor="pet-weight" className={labelClass}>
              Weight kg <OptionalHint />
            </label>
            <Input
              id="pet-weight"
              type="number"
              step="0.1"
              min="0"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              placeholder="e.g. 12.5"
              className="clay-inset border-0"
            />
          </div>
        </div>
        <div>
          <label htmlFor="pet-birthday" className={labelClass}>
            Birthday <OptionalHint />
          </label>
          <Input
            id="pet-birthday"
            type="date"
            value={birthday}
            onChange={(event) => setBirthday(event.target.value)}
            className="clay-inset border-0"
          />
        </div>
        <Button
          type="submit"
          disabled={saving}
          className="clay-btn clay-peach border-0 font-bold text-primary-foreground"
        >
          {saving ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}
          Add to my family
        </Button>
      </div>
    </form>
  );
}

/** Empty state when the account has no pets yet. */
export function EmptyHub({ onOpen }) {
  return (
    <section className="mt-10 flex flex-col items-center text-center">
      <div className="flex items-end gap-2 sm:gap-4">
        <PetPhoto src={PET_PHOTOS.catWhite} alt="" className="size-24 sm:size-28" />
        <PetPhoto src={PET_PHOTOS.dogGolden} alt="" className="clay-float size-32 sm:size-40" />
        <PetPhoto src={PET_PHOTOS.catTabby} alt="" className="size-24 sm:size-28" />
      </div>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">Welcome to your pet's hub</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        Add your first cat or dog and start tracking vaccinations, health records and their next vet visit — all in one
        soft, squishy place.
      </p>
      <Button onClick={onOpen} className="clay-btn clay-peach mt-7 px-7 py-6 font-bold text-primary-foreground">
        <Plus className="size-5" /> Add your first pet
      </Button>
    </section>
  );
}
