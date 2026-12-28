import { useQuery } from "convex/react";
import { BookOpenCheck, HeartPulse, Plus, ShieldCheck, Sparkles, Stethoscope, UserRound, UtensilsCrossed } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import logo from "../assets/logo.js";
import { AddPetForm, EmptyHub } from "../components/dashboard/add-pet-dialog";
import { Assistant } from "../components/dashboard/assistant";
import { DietLog } from "../components/dashboard/diet-log";
import { HealthRecords } from "../components/dashboard/health-records";
import { PetHeader, PetIcon } from "../components/dashboard/pet-header";
import { Resources } from "../components/dashboard/resources";
import { VaccineTracker } from "../components/dashboard/vaccine-tracker";
import { VetVisitPrep } from "../components/dashboard/vet-visit-prep";
import { BadgeCheck } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "../components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const pets = useQuery(api.pets.listMyPets);
  const petList = pets ?? [];
  const isProQuery = useQuery(api.billingData.isPro, {});
  const atFreePetLimit = isProQuery === false && petList.length >= 1;
  const speciesParam = searchParams.get("species");
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    if (pets !== undefined && speciesParam && pets.length === 0) setAddOpen(true);
  }, [pets, speciesParam]);

  const petParam = searchParams.get("pet");
  const activePet = useMemo(
    () => petList.find((pet) => pet._id === petParam) ?? petList[0] ?? null,
    [petList, petParam],
  );

  useEffect(() => {
    if (activePet && activePet._id !== petParam) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("pet", activePet._id);
          next.delete("species");
          return next;
        },
        { replace: true },
      );
    }
  }, [activePet, petParam, setSearchParams]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 right-0 size-96 rounded-full bg-[var(--clay-pink)] opacity-30 blur-3xl" />
        <div className="absolute bottom-0 -left-24 size-96 rounded-full bg-[var(--clay-blue)] opacity-25 blur-3xl" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6">
        <button type="button" onClick={() => navigate("/")} className="flex items-center gap-3">
          <div className="clay-sm flex size-11 items-center justify-center p-1.5">
            <img src={logo} alt="Pet Wellness Guide" className="size-full rounded-xl" />
          </div>
          <span className="text-lg font-extrabold tracking-tight">Pet Wellness Guide</span>
        </button>

        <div className="flex items-center gap-3">
          {isProQuery === false && (
            <button
              type="button"
              onClick={() => navigate("/billing")}
              className="clay-pill bg-[var(--clay-blue)] px-3 py-1.5 text-xs font-bold text-[var(--clay-deep)] transition-transform hover:-translate-y-0.5"
              title="Free plan — 1 pet, 10 AI questions per day. Click to upgrade."
            >
              Free plan · Upgrade
            </button>
          )}
          {isProQuery === true && (
            <span className="clay-pill bg-[var(--clay-green)] px-3 py-1.5 text-xs font-bold text-[var(--clay-deep)]">
              <BadgeCheck className="mr-1 inline size-4" /> Pro
            </span>
          )}
          <span className="clay-pill flex items-center gap-2 bg-[var(--secondary)] px-4 py-2 text-sm font-bold text-[var(--clay-deep)]">
            <UserRound className="size-4" />
            {user?.name || user?.email || "Pet parent"}
          </span>
          <Button
            onClick={handleSignOut}
            variant="outline"
            className="clay-sm border-0 bg-[var(--card)] font-bold"
          >
            Sign out
          </Button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-20">
        {/* Pet switcher row */}
        <section className="mt-2 flex flex-wrap items-center gap-3">
          {petList.map((pet) => {
            const active = activePet?._id === pet._id;
            return (
              <button
                key={pet._id}
                type="button"
                onClick={() => setSearchParams({ pet: pet._id }, { replace: true })}
                className={`clay-sm flex items-center gap-2.5 px-4 py-2.5 transition-transform hover:-translate-y-0.5 ${
                  active
                    ? pet.species === "dog"
                      ? "clay-sun text-[var(--clay-deep)]"
                      : "clay-lilac text-[var(--clay-deep)]"
                    : "bg-[var(--card)] text-muted-foreground"
                }`}
              >
                <PetIcon pet={pet} px={20} />
                <span className="font-bold">{pet.name}</span>
              </button>
            );
          })}

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                title={atFreePetLimit ? "The Free plan includes 1 pet — upgrade to Pro to add more" : undefined}
                className="clay-sm flex items-center gap-2 bg-[var(--clay-green)] px-4 py-2.5 font-bold text-[var(--clay-deep)] transition-transform hover:-translate-y-0.5"
              >
                <Plus className="size-5" /> Add pet
              </button>
            </DialogTrigger>
            <DialogContent className="clay border-0 p-8 sm:max-w-md">
              <AddPetForm
                prefillSpecies={speciesParam === "cat" ? "cat" : speciesParam === "dog" ? "dog" : undefined}
                onAdded={() => setAddOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </section>

        {petList.length === 0 || !activePet ? (
          <EmptyHub onOpen={() => setAddOpen(true)} />
        ) : (
          <PetWorkspace pet={activePet} isPro={isProQuery === true} />
        )}
      </main>
    </div>
  );
}

/** All tabs for the selected pet. */
function PetWorkspace({ pet, isPro }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState("vaccines");
  const [seedQuestion, setSeedQuestion] = useState(null);
  const [prepOpen, setPrepOpen] = useState(false);
  const vaccinations = useQuery(api.records.listVaccinations, { petId: pet._id }) ?? [];
  const records = useQuery(api.records.listHealthRecords, { petId: pet._id }) ?? [];

  const askAssistant = (question) => {
    setSeedQuestion(question);
    setTab("assistant");
  };

  const openVetPrep = () => {
    if (!isPro) {
      toast.error("The vet visit prep sheet is a Pro feature. Upgrade to unlock it! 🩺", {
        duration: 7000,
        action: { label: "See Pro", onClick: () => navigate("/billing") },
      });
      return;
    }
    setPrepOpen(true);
  };

  return (
    <div className="mt-8 flex flex-col gap-8">
      <PetHeader pet={pet} onOpenVaccines={() => setTab("vaccines")} />

      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={openVetPrep}
          className="clay-btn clay-butter border-0 font-bold text-[var(--clay-deep)]"
        >
          <BookOpenCheck className="size-4" />
          Vet visit prep sheet
          {!isPro && (
            <span className="clay-pill ml-1.5 bg-white/60 px-2 py-0.5 text-[10px] font-black text-[var(--clay-deep)]">
              PRO
            </span>
          )}
        </Button>
        <span className="text-xs text-muted-foreground">
          A one-page summary — vaccines, diet, history and questions — to bring to the vet.
        </span>
      </div>

      <VetVisitPrep pet={pet} vaccinations={vaccinations} records={records} open={prepOpen} onOpenChange={setPrepOpen} />

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList className="clay-sm h-auto w-full flex-wrap justify-start gap-1 bg-[var(--card)] p-2 sm:w-fit">
          <TabsTrigger
            value="vaccines"
            className="rounded-full px-4 py-2 font-bold data-[state=active]:bg-[var(--clay-sun)] data-[state=active]:text-[var(--clay-deep)]"
          >
            <ShieldCheck className="size-4" /> Vaccinations
          </TabsTrigger>
          <TabsTrigger
            value="diet"
            className="rounded-full px-4 py-2 font-bold data-[state=active]:bg-[var(--clay-green)] data-[state=active]:text-[var(--clay-deep)]"
          >
            <UtensilsCrossed className="size-4" /> Daily diet
          </TabsTrigger>
          <TabsTrigger
            value="records"
            className="rounded-full px-4 py-2 font-bold data-[state=active]:bg-[var(--clay-blue)] data-[state=active]:text-[var(--clay-deep)]"
          >
            <HeartPulse className="size-4" /> Health records
          </TabsTrigger>
          <TabsTrigger
            value="assistant"
            className="rounded-full px-4 py-2 font-bold data-[state=active]:bg-[var(--clay-pink)] data-[state=active]:text-[var(--clay-deep)]"
          >
            <Sparkles className="size-4" /> AI assistant
          </TabsTrigger>
          <TabsTrigger
            value="resources"
            className="rounded-full px-4 py-2 font-bold data-[state=active]:bg-[var(--clay-lilac)] data-[state=active]:text-[var(--clay-deep)]"
          >
            <Stethoscope className="size-4" /> Trusted resources
          </TabsTrigger>
        </TabsList>

        <TabsContent value="vaccines" className="mt-6">
          <VaccineTracker pet={pet} />
        </TabsContent>
        <TabsContent value="diet" className="mt-6">
          <DietLog pet={pet} onAskAssistant={askAssistant} />
        </TabsContent>
        <TabsContent value="records" className="mt-6">
          <HealthRecords pet={pet} isPro={isPro} />
        </TabsContent>
        <TabsContent value="assistant" className="mt-6">
          <Assistant pet={pet} seed={seedQuestion} onSeedConsumed={() => setSeedQuestion(null)} />
        </TabsContent>
        <TabsContent value="resources" className="mt-6">
          <Resources />
        </TabsContent>
      </Tabs>
    </div>
  );
}
