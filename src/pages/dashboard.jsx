import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  BookOpenCheck,
  HeartPulse,
  Plus,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRound,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import logo from "../assets/logo.js";
import { AddPetDialog } from "../components/dashboard/add-pet-dialog.jsx";
import { Assistant } from "../components/dashboard/assistant.jsx";
import { DietLog } from "../components/dashboard/diet-log.jsx";
import { HealthRecords } from "../components/dashboard/health-records.jsx";
import { Resources } from "../components/dashboard/resources.jsx";
import { VaccineTracker } from "../components/dashboard/vaccine-tracker.jsx";
import { VetVisitPrep } from "../components/dashboard/vet-visit-prep.jsx";
import appIcon from "../components/icons.js";
import { PET_PHOTOS, PetPhoto } from "../components/pet-photo.jsx";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { useAuth } from "../lib/auth";
import { api } from "../lib/api";

const TABS = [
  { value: "vaccines", label: "Vaccines", icon: ShieldCheck },
  { value: "diet", label: "Diet", icon: UtensilsCrossed },
  { value: "records", label: "Health records", icon: HeartPulse },
  { value: "assistant", label: "Assistant", icon: Sparkles },
  { value: "resources", label: "Resources", icon: BookOpenCheck },
  { value: "vet-prep", label: "Vet visit prep", icon: Stethoscope },
];

/** Pet hub: pet switcher, tab bar and the active tab's panel. */
export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const pets = useQuery(api.pets.listPets, {}) ?? [];
  const subscriptionStatus = useQuery(api.subscriptions.getSubscriptionStatus, user ? { userId: user._id } : "skip");
  const isPro = subscriptionStatus?.isPro === true;

  const [activePetId, setActivePetId] = useState(null);
  const [tab, setTab] = useState("vaccines");
  const [assistantSeed, setAssistantSeed] = useState(null);
  const [addOpen, setAddOpen] = useState(false);

  const activePet = pets.find((pet) => pet._id === activePetId) ?? pets[0] ?? null;

  useEffect(() => {
    if (pets.length > 0 && !pets.some((pet) => pet._id === activePetId)) {
      setActivePetId(pets[0]._id);
    }
  }, [pets, activePetId]);

  useEffect(() => {
    const requestedTab = searchParams.get("tab");
    if (requestedTab && TABS.some((item) => item.value === requestedTab)) setTab(requestedTab);
  }, [searchParams]);

  const changeTab = (value) => {
    setTab(value);
    const next = new URLSearchParams(searchParams);
    if (value === "vaccines") next.delete("tab");
    else next.set("tab", value);
    setSearchParams(next, { replace: true });
  };

  const askAssistant = (question) => {
    setAssistantSeed(question);
    changeTab("assistant");
  };

  const handleAddPet = () => {
    if (!isPro && pets.length >= 1) {
      toast.error("The Free plan includes 1 pet. Upgrade to Pro to add more cats and dogs!", {
        duration: 7000,
        action: { label: "See Pro", onClick: () => navigate("/billing") },
      });
      navigate("/billing");
      return;
    }
    setAddOpen(true);
  };

  if (pets.length === 0) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center px-5 py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="clay max-w-md p-8"
        >
          <PetPhoto src={PET_PHOTOS.dogGolden} alt="" className="clay-float mx-auto size-28" />
          <h1 className="mt-5 text-2xl font-black tracking-tight">Add your first pet</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Set up a card for your cat or dog — name, species, breed and birthday. Then their vaccine, diet and health
            hub is ready to go.
          </p>
          <Button
            onClick={() => setAddOpen(true)}
            className="clay-btn clay-peach mt-6 h-12 w-full border-0 font-bold text-primary-foreground"
          >
            <Plus className="size-4" /> Add a pet
          </Button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-4 text-xs font-bold text-muted-foreground hover:text-foreground"
          >
            Back to home
          </button>
        </motion.div>
        <AddPetDialog open={addOpen} onOpenChange={setAddOpen} isPro={isPro} petCount={pets.length} />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden pb-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 size-80 rounded-full bg-[var(--clay-sun)] opacity-30 blur-3xl" />
        <div className="absolute top-1/4 -right-32 size-96 rounded-full bg-[var(--clay-pink)] opacity-25 blur-3xl" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="clay-sm flex size-11 items-center justify-center bg-[var(--clay-orange)] p-1.5">
            <img src={appIcon} alt="Pet Wellness Guide" className="size-full rounded-xl" />
          </div>
          <div>
            <p className="text-base leading-tight font-black tracking-tight">Pet Wellness Guide</p>
            <p className="text-[11px] font-bold tracking-widest text-[var(--clay-deep)]/60 uppercase">
              Every age &amp; breed
            </p>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={() => navigate("/billing")}
            className="clay-pill px-4 py-2 text-xs font-bold text-[var(--clay-deep)]"
          >
            {isPro ? (
              <>
                <BadgeCheck className="size-4 text-primary" /> Pro plan
              </>
            ) : (
              <>
                <Sparkles className="size-4 text-primary" /> Upgrade
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            onClick={handleAddPet}
            className="clay-pill hidden px-4 py-2 text-xs font-bold text-[var(--clay-deep)] sm:inline-flex"
          >
            <Plus className="size-4" /> Add pet
          </Button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-5">
        {/* Pet switcher */}
        <div className="flex flex-wrap items-end gap-3">
          {pets.map((pet) => {
            const active = pet._id === activePet?._id;
            return (
              <button
                key={pet._id}
                type="button"
                onClick={() => setActivePetId(pet._id)}
                className={`clay-sm flex items-center gap-3 px-4 py-3 transition-transform ${
                  active ? "clay-sun -translate-y-1" : "bg-[var(--card)]"
                }`}
              >
                <PetPhoto
                  src={pet.species === "dog" ? PET_PHOTOS.dogPug : PET_PHOTOS.catGreen}
                  alt=""
                  className="size-11 shrink-0"
                />
                <span className="text-left">
                  <span className="block text-sm font-black text-[var(--clay-deep)]">{pet.name}</span>
                  <span className="block text-[11px] font-bold text-[var(--clay-deep)]/65">
                    {pet.breed || "Pet"} · {pet.species === "dog" ? "Dog" : "Cat"}
                  </span>
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleAddPet}
            aria-label="Add a pet"
            className="clay-pill clay-blue flex size-12 items-center justify-center text-[var(--clay-deep)] transition-transform hover:scale-105 sm:hidden"
          >
            <Plus className="size-5" />
          </button>
        </div>

        {activePet && (
          <>
            {/* Pet summary banner */}
            <div className="clay clay-cream mt-5 flex flex-wrap items-center justify-between gap-4 p-6">
              <div className="flex items-center gap-4">
                <PetPhoto
                  src={activePet.species === "dog" ? PET_PHOTOS.dogGolden : PET_PHOTOS.catTabby}
                  alt=""
                  className="clay-float size-20 shrink-0 sm:size-24"
                />
                <div>
                  <p className="text-2xl font-black tracking-tight text-[var(--clay-deep)] sm:text-3xl">
                    {activePet.name}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[var(--clay-deep)]/70">
                    {[activePet.breed, activePet.species === "dog" ? "Dog" : "Cat"].filter(Boolean).join(" · ")}
                    {activePet.birthday ? ` · Born ${activePet.birthday}` : ""}
                  </p>
                </div>
              </div>
              <Button
                onClick={() => askAssistant(`Give me a quick wellness check-in for ${activePet.name} — three things to keep an eye on this week.`)}
                className="clay-btn clay-peach border-0 font-bold text-primary-foreground"
              >
                <Sparkles className="size-4" /> Weekly check-in
              </Button>
            </div>

            <Tabs value={tab} onValueChange={changeTab} className="mt-6">
              <TabsList className="clay-inset flex h-auto w-full flex-wrap justify-start gap-1 overflow-x-auto border-0 bg-transparent p-1.5">
                {TABS.map((item) => (
                  <TabsTrigger
                    key={item.value}
                    value={item.value}
                    className="clay-pill gap-1.5 px-3.5 py-2 text-xs font-bold text-[var(--clay-deep)] data-[state=active]:bg-[var(--card)] sm:text-sm"
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <div className="mt-5">
                <TabsContent value="vaccines" className="mt-0">
                  <VaccineTracker pet={activePet} />
                </TabsContent>
                <TabsContent value="diet" className="mt-0">
                  <DietLog pet={activePet} onAskAssistant={askAssistant} />
                </TabsContent>
                <TabsContent value="records" className="mt-0">
                  <HealthRecords pet={activePet} isPro={isPro} />
                </TabsContent>
                <TabsContent value="assistant" className="mt-0">
                  <Assistant
                    pet={activePet}
                    seed={assistantSeed}
                    onSeedConsumed={() => setAssistantSeed(null)}
                  />
                </TabsContent>
                <TabsContent value="resources" className="mt-0">
                  <Resources onAskAssistant={askAssistant} />
                </TabsContent>
                <TabsContent value="vet-prep" className="mt-0">
                  <VetVisitPrep pet={activePet} />
                </TabsContent>
              </div>
            </Tabs>
          </>
        )}
      </main>

      <AddPetDialog open={addOpen} onOpenChange={setAddOpen} isPro={isPro} petCount={pets.length} />
    </div>
  );
}
