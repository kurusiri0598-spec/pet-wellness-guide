import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Sparkles } from "../components/icons";
import { BookOpenCheck, HeartPulse, PawPrint, PET_PHOTOS, PetPhoto, ShieldCheck, Stethoscope } from "../components/pet-photo";
import { SplashScreen } from "../components/splash-screen";
import { Button } from "../components/ui/button";
import { useAuth } from "../lib/auth";
import logo from "../assets/logo.js";
import { TESTIMONIALS } from "../content/landing";

const SPLASH_KEY = "pwg-splash-seen";

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, ease: "easeOut" },
};

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showSplash, setShowSplash] = useState(
    () => typeof window !== "undefined" && !window.sessionStorage.getItem(SPLASH_KEY),
  );

  const dismissSplash = useCallback(() => {
    window.sessionStorage.setItem(SPLASH_KEY, "1");
    setShowSplash(false);
  }, []);

  useEffect(() => {
    if (!showSplash) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [showSplash]);

  const startWithSpecies = (species) => {
    navigate(
      isAuthenticated
        ? `/dashboard?species=${species}`
        : `/auth?species=${species}&returnTo=%2Fdashboard%3Fspecies%3D${species}`,
    );
  };
  const signIn = () => navigate(isAuthenticated ? "/dashboard" : "/auth?returnTo=%2Fdashboard");

  return (
    <>
      <AnimatePresence>{showSplash && <SplashScreen onDone={dismissSplash} />}</AnimatePresence>

      <div className="relative min-h-screen overflow-hidden">
        {/* Soft background glows and floating paw prints */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-32 -left-24 size-[26rem] rounded-full bg-[var(--clay-sun)] opacity-40 blur-3xl" />
          <div className="absolute top-1/3 -right-40 size-[30rem] rounded-full bg-[var(--clay-orange)] opacity-25 blur-3xl" />
          <div className="absolute bottom-0 left-1/4 size-96 rounded-full bg-[var(--clay-blue)] opacity-25 blur-3xl" />
          <span aria-hidden className="clay-float absolute top-24 left-[6%]">
            <PawPrint className="size-10 -rotate-12 text-[var(--clay-orange)] opacity-30" />
          </span>
          <span aria-hidden className="clay-float absolute top-44 right-[9%]" style={{ animationDelay: "1.4s" }}>
            <PawPrint className="size-8 rotate-12 text-[var(--clay-orange)] opacity-25" />
          </span>
          <span aria-hidden className="clay-float absolute bottom-24 left-[14%]" style={{ animationDelay: "2.2s" }}>
            <PawPrint className="size-9 rotate-6 text-[var(--clay-deep)] opacity-15" />
          </span>
        </div>

        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="clay-sm flex size-12 items-center justify-center bg-[var(--clay-orange)] p-1.5">
              <img src={logo} alt="Pet Wellness Guide" className="size-full rounded-xl" />
            </div>
            <div>
              <p className="text-lg leading-tight font-black tracking-tight text-foreground">Pet Wellness Guide</p>
              <p className="text-[11px] font-bold tracking-widest text-[var(--clay-deep)]/60 uppercase">
                For every age &amp; breed
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={signIn} className="clay-btn clay-peach border-0 px-5 font-bold text-primary-foreground">
              {isAuthenticated ? "Open my hub" : "Sign in"}
              <ArrowRight />
            </Button>
          </div>
        </header>

        <main className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-20">
          {/* Hero */}
          <section className="grid items-center gap-10 pt-8 lg:grid-cols-[1.05fr_1fr] lg:pt-14">
            <div className="text-center lg:text-left">
              <div className="clay-pill clay-butter inline-flex items-center gap-2 px-4 py-2 text-[11px] font-black tracking-widest text-[var(--clay-deep)] uppercase">
                <ShieldCheck className="size-3.5" /> Educational only · Trusted veterinary sources
              </div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="mt-6 text-4xl leading-[1.05] font-black tracking-tight text-foreground sm:text-5xl md:text-6xl"
              >
                Your pet loves you like <span className="clay-highlight">family</span>. Give them a{" "}
                <span className="clay-highlight">guide</span> of their own.
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
                className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
              >
                Track vaccinations, diet and health records for every cat and dog in your family, get gentle help with
                the small stuff, and walk into the next vet visit prepared — with an AI assistant that leans on guidance
                from the AVMA and friends.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.2, ease: "easeOut" }}
                className="clay mt-9 grid overflow-hidden sm:grid-cols-2"
              >
                <SpeciesCard
                  title="I have a dog"
                  blurb="Puppy shots, heartworm care, walks and daily wellness."
                  tone="clay-sun"
                  onClick={() => startWithSpecies("dog")}
                  divider
                  art={<PetPhoto src={PET_PHOTOS.dogGolden} alt="" shape="squircle" className="size-20 sm:size-24" />}
                />
                <SpeciesCard
                  title="I have a cat"
                  blurb="Kitten boosters, indoor wellness, grooming and more."
                  tone="clay-lilac"
                  onClick={() => startWithSpecies("cat")}
                  art={<PetPhoto src={PET_PHOTOS.catTabby} alt="" shape="squircle" className="size-20 sm:size-24" />}
                />
              </motion.div>

              <p className="mt-4 text-xs text-muted-foreground">
                Pick one to set up their hub — you can add cats <em>and</em> dogs once you're inside.
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
              className="relative"
            >
              <div className="clay clay-cream relative flex items-end justify-center gap-3 px-4 pt-8 pb-6 sm:gap-5 sm:px-8">
                <PetPhoto src={PET_PHOTOS.catTabby} alt="Tabby cat" className="size-28 sm:size-36" />
                <PetPhoto src={PET_PHOTOS.dogGolden} alt="Golden retriever" className="clay-float size-40 sm:size-52" />
                <PetPhoto src={PET_PHOTOS.catWhite} alt="White cat" className="size-24 sm:size-32" />
              </div>
              <FloatingBadge
                className="-top-4 -left-2 sm:left-2"
                icon={<ShieldCheck className="size-4" />}
                label="Vaccines tracked"
                tone="clay-green"
                delay={0.6}
              />
              <FloatingBadge
                className="-bottom-6 right-2"
                icon={<Sparkles className="size-4" />}
                label="Trusted answers"
                tone="clay-butter"
                delay={0.8}
              />
            </motion.div>
          </section>

          {/* Orange "Join our pet family" band */}
          <section className="relative mt-24">
            <div className="clay-band wave-top paw-dots -mt-16 bg-[var(--clay-orange)] pt-24 pb-4 text-center sm:pt-28">
              <div className="mx-auto max-w-2xl px-5">
                <p className="font-script text-xl text-white/85 sm:text-2xl">woof! meow! come on in!</p>
                <h2 className="mt-1 text-3xl font-black tracking-tight text-white sm:text-5xl">Join our pet family</h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
                  One soft, friendly home for every dog and cat you love — from tiny kittens to slow, sunny seniors.
                </p>
                <button
                  type="button"
                  onClick={signIn}
                  className="clay-btn mt-6 inline-flex items-center gap-2 bg-white px-6 py-6 text-sm font-black text-[var(--clay-deep)]"
                >
                  Join here — it's free <ArrowRight className="size-4" />
                </button>
              </div>
              <div className="mx-auto mt-6 flex max-w-4xl flex-wrap items-end justify-center gap-3 px-4 pb-4 sm:gap-4">
                <PetPhoto src={PET_PHOTOS.catGreen} alt="" className="size-20 -rotate-3" />
                <PetPhoto src={PET_PHOTOS.dogJump} alt="" className="size-24 rotate-2" />
                <PetPhoto src={PET_PHOTOS.dogGolden} alt="" className="size-28" />
                <PetPhoto src={PET_PHOTOS.catTabby} alt="" className="size-24 -rotate-2" />
                <PetPhoto src={PET_PHOTOS.dogPug} alt="" className="size-24 rotate-3" />
                <PetPhoto src={PET_PHOTOS.catWhite} alt="" className="size-20 -rotate-2" />
              </div>
            </div>
            <div className="h-12 w-full bg-[var(--clay-orange)]" />
          </section>

          {/* Features */}
          <section className="mt-20">
            <motion.h2 {...reveal} className="text-center text-2xl font-black tracking-tight sm:text-4xl">
              Everything in one squishy place
            </motion.h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm text-muted-foreground">
              Built around the questions pet owners actually ask — and the records they always forget to bring.
            </p>
            <div className="mx-auto mt-10 grid max-w-3xl gap-6 sm:grid-cols-2">
              <FeatureCard
                className="clay clay-green"
                icon={<ShieldCheck className="size-6" />}
                title="Vaccine tracking"
                body="Log every shot and booster, see what's due next, and never miss a date again."
              />
              <FeatureCard
                className="clay clay-pink"
                icon={<HeartPulse className="size-6" />}
                title="Health records"
                body="Checkups, symptoms, meds and weights — a tidy timeline for every age and stage."
              />
              <FeatureCard
                className="clay clay-butter"
                icon={<Sparkles className="size-6" />}
                title="AI assistant"
                body="Ask the small questions anytime. Answers grounded in AVMA, AAHA and CDC guidance."
              />
              <FeatureCard
                className="clay clay-blue"
                icon={<BookOpenCheck className="size-6" />}
                title="Vet-visit prep"
                body="Walk in with organized records and smarter questions — walk out with clearer answers."
              />
            </div>
          </section>

          {/* Welcome block + four steps */}
          <section className="mt-24 grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
            <motion.div {...reveal} className="clay clay-peach p-8 text-primary-foreground sm:p-10">
              <div className="clay-pill inline-flex bg-white/25 px-3 py-1.5 text-[11px] font-black tracking-widest uppercase">
                For good boys, good girls &amp; every cat
              </div>
              <h3 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">
                <span className="font-script font-bold">Welcome to our</span> pet wellness home — a small, soft place
                for a very important member of the family.
              </h3>
              <p className="mt-3 text-sm leading-relaxed opacity-95 sm:text-base">
                The wag at the door, the slow blink across the room — your pet spends their whole life telling you that
                you're their world. This guide gives that devotion real backup: gentle daily help when you have a
                question, and serious, organised records when it matters.
              </p>
              <ul className="mt-6 flex flex-col gap-2.5 text-sm font-bold">
                {[
                  "Takes under a minute to set up",
                  "Works for dogs, cats, puppies, kittens and seniors",
                  "Free plan for your first pet",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <PawPrint className="mt-0.5 size-4 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button
                onClick={signIn}
                className="clay-btn mt-7 border-0 bg-white px-6 py-6 font-black text-[var(--clay-deep)]"
              >
                Start free <ArrowRight className="size-4" />
              </Button>
            </motion.div>

            <div className="grid gap-4 sm:grid-cols-2">
              <StepCard
                step="01"
                title="Add your pet"
                body="Name, species, breed and birthday — a card, not a form."
                tone="clay-sun"
              />
              <StepCard
                step="02"
                title="Log the basics"
                body="Vaccinations, food, weight and health records in one timeline."
                tone="clay-green"
              />
              <StepCard
                step="03"
                title="Ask anything"
                body="Short, friendly answers from trusted veterinary sources."
                tone="clay-lilac"
              />
              <StepCard
                step="04"
                title="Walk in prepared"
                body="A tidy summary and sharper questions for your next visit."
                tone="clay-pink"
              />
            </div>
          </section>

          {/* Trust block */}
          <section className="mt-24 grid items-center gap-8 lg:grid-cols-2">
            <motion.div {...reveal} className="clay clay-cream relative p-8 sm:p-10">
              <div className="flex items-end justify-center gap-4">
                <PetPhoto src={PET_PHOTOS.dogJump} alt="Happy dog jumping" className="size-32 sm:size-40" />
                <PetPhoto src={PET_PHOTOS.catGreen} alt="Green-eyed cat" className="size-32 sm:size-40" />
              </div>
              <p className="mt-4 text-center text-sm leading-relaxed text-[var(--clay-deep)]/80">
                Cats, dogs, kittens, seniors — track them all, all ages, in one gentle hub that grows with your family.
              </p>
            </motion.div>
            <div className="flex flex-col gap-5">
              {[
                {
                  icon: <ShieldCheck className="size-5" />,
                  title: "Grounded in trusted sources",
                  body: "The assistant leans on guidance from the AVMA and other world-leading veterinary organizations — never random forums.",
                },
                {
                  icon: <Stethoscope className="size-5" />,
                  title: "Educational, never diagnostic",
                  body: "This site teaches and organizes. For anything urgent or uncertain, we always point you to a licensed veterinarian.",
                },
                {
                  icon: <Heart className="size-5" />,
                  title: "Made for real pet families",
                  body: "Built around real routines — puppy weeks, adoption paperwork, senior checkups and everything between.",
                },
              ].map((item) => (
                <motion.div key={item.title} {...reveal} className="clay-sm flex items-start gap-4 p-5">
                  <div className="clay-pill clay-butter mt-0.5 flex size-10 shrink-0 items-center justify-center text-[var(--clay-deep)]">
                    {item.icon}
                  </div>
                  <div>
                    <p className="font-black text-foreground">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Testimonials */}
          <section className="relative mt-24 pb-6">
            <div
              aria-hidden
              className="paw-dots absolute inset-x-0 bottom-0 h-52 rounded-t-[3rem] bg-[var(--clay-orange)] sm:h-56"
            />
            <div className="relative z-10">
              <motion.h2 {...reveal} className="text-center text-2xl font-black tracking-tight sm:text-4xl">
                Loved by <span className="clay-highlight">happy tails</span>
              </motion.h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {TESTIMONIALS.map((item) => (
                  <motion.figure key={item.name} {...reveal} className="clay clay-cream flex flex-col p-6">
                    <div aria-label="5 out of 5 paws" className="flex gap-1 text-primary">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Heart key={index} className="size-4" />
                      ))}
                    </div>
                    <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-[var(--clay-deep)]/85">
                      “{item.quote}”
                    </blockquote>
                    <figcaption className="mt-5 flex items-center gap-3">
                      <PetPhoto src={PET_PHOTOS[item.photo]} alt={item.alt} className="size-12 shrink-0" />
                      <span>
                        <span className="block text-sm font-black text-[var(--clay-deep)]">{item.name}</span>
                        <span className="block text-xs text-[var(--clay-deep)]/65">{item.meta}</span>
                      </span>
                    </figcaption>
                  </motion.figure>
                ))}
              </div>
            </div>
          </section>

          {/* Final call to action */}
          <section className="mt-24">
            <motion.div {...reveal} className="clay clay-cream relative overflow-hidden p-10 text-center sm:p-14">
              <div
                aria-hidden
                className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-[var(--clay-sun)] opacity-50 blur-3xl"
              />
              <div className="flex items-end justify-center gap-4">
                <PetPhoto src={PET_PHOTOS.catWhite} alt="Cat" className="size-28 sm:size-32" />
                <PetPhoto src={PET_PHOTOS.dogPug} alt="Pug dog" className="clay-float size-36 sm:size-44" />
              </div>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--clay-deep)] sm:text-4xl">
                Ready to be the pet parent they think you are?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--clay-deep)]/70 sm:text-base">
                Set up their hub in under a minute — no vet paperwork required.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  onClick={() => startWithSpecies("dog")}
                  className="clay-btn clay-sun border-0 px-7 py-6 font-black text-[var(--clay-deep)]"
                >
                  Start with my dog
                </Button>
                <Button
                  onClick={() => startWithSpecies("cat")}
                  className="clay-btn clay-lilac border-0 px-7 py-6 font-black text-[var(--clay-deep)]"
                >
                  Start with my cat
                </Button>
              </div>
            </motion.div>
          </section>
        </main>

        <footer className="relative z-10 border-t border-border/60 py-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-5 text-center">
            <div className="flex items-center gap-2">
              <img src={logo} alt="" className="size-7 rounded-lg" />
              <span className="text-sm font-black">Pet Wellness Guide</span>
            </div>
            <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
              Educational resource only — not veterinary advice, diagnosis or treatment. Always consult a licensed
              veterinarian about your pet's health. Content is informed by trusted organizations including the AVMA,
              AAHA, AAFP, CDC and WSAVA.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}

function FloatingBadge({ className = "", icon, label, tone, delay }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 12, scale: 0.9 }}
      animate={{ opacity: 1, y: [0, -8, 0], scale: 1 }}
      transition={{
        opacity: { duration: 0.4, delay },
        scale: { duration: 0.4, delay },
        y: { duration: 3.6, repeat: Infinity, ease: "easeInOut", delay },
      }}
      className={`clay-pill absolute ${tone} ${className} inline-flex items-center gap-2 px-3.5 py-2 text-xs font-black text-[var(--clay-deep)]`}
    >
      {icon} {label}
    </motion.span>
  );
}

function SpeciesCard({ title, blurb, tone, onClick, art, divider }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex items-center gap-4 p-5 text-left transition-[filter] duration-200 hover:brightness-105 focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-ring/70 focus-visible:outline-solid ${tone} ${divider ? "border-b-[3px] border-[var(--card)] sm:border-b-0 sm:border-r-[3px]" : ""}`}
    >
      <span className="shrink-0 transition-transform duration-200 group-hover:scale-105">{art}</span>
      <span className="flex flex-col gap-1">
        <span className="font-script text-2xl font-bold text-[var(--clay-deep)]">{title}</span>
        <span className="text-xs leading-relaxed text-[var(--clay-deep)]/80">{blurb}</span>
        <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-black text-[var(--clay-deep)]">
          Set up their hub
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </span>
    </button>
  );
}

function FeatureCard({ icon, title, body, className }) {
  return (
    <motion.div
      {...reveal}
      className={`clay-sm p-6 transition-transform duration-200 hover:-translate-y-1 ${className ?? ""}`}
    >
      <div className="clay-pill flex size-11 items-center justify-center bg-white/70 text-[var(--clay-deep)]">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-black text-[var(--clay-deep)]">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[var(--clay-deep)]/75">{body}</p>
    </motion.div>
  );
}

function StepCard({ step, title, body, tone }) {
  return (
    <motion.div {...reveal} className={`clay-sm p-5 ${tone}`}>
      <span className="clay-pill inline-flex bg-white/70 px-3 py-1 text-xs font-black text-[var(--clay-deep)]">
        {step}
      </span>
      <h3 className="mt-3 font-black text-[var(--clay-deep)]">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--clay-deep)]/75">{body}</p>
    </motion.div>
  );
}
