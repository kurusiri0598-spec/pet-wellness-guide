// Core vaccines used for the coverage checklist (AAHA / AAFP reference).
export const CORE_VACCINES = {
  dog: [
    {
      name: "Rabies",
      aliases: ["rabies"],
      cadence: "Required by law in most US states; boosters every 1–3 years",
    },
    {
      name: "DHPP",
      aliases: ["dhpp", "dapp", "da2pp", "distemper", "parvo", "adenovirus", "parainfluenza", "5-in-1", "4-in-1"],
      cadence: "Puppy series, then booster every 1–3 years",
    },
    {
      name: "Bordetella",
      aliases: ["bordetella", "kennel cough", "parainfluenza-bordetella"],
      cadence: "Every 6–12 months if around other dogs",
    },
    {
      name: "Leptospirosis",
      aliases: ["leptospirosis", "lepto"],
      cadence: "Yearly for most dogs; ask your vet about local risk",
    },
    { name: "Lyme", aliases: ["lyme", "borrelia"], cadence: "Yearly in tick-heavy regions" },
    {
      name: "Canine influenza",
      aliases: ["canine influenza", "civ", "dog flu", "h3n2"],
      cadence: "Yearly if boarding, grooming, or socializing",
    },
  ],
  cat: [
    {
      name: "Rabies",
      aliases: ["rabies"],
      cadence: "Required by law in most US states; boosters every 1–3 years",
    },
    {
      name: "FVRCP",
      aliases: ["fvrcp", "feline distemper", "panleukopenia", "herpesvirus", "calicivirus", "3-in-1"],
      cadence: "Kitten series, then booster every 1–3 years",
    },
    {
      name: "FeLV",
      aliases: ["felv", "feline leukemia", "leukemia"],
      cadence: "Kitten series, then boosters based on lifestyle risk",
    },
    {
      name: "Chlamydia",
      aliases: ["chlamydia", "chlamydia felis"],
      cadence: "Only in multi-cat settings with outbreaks",
    },
    { name: "Bordetella", aliases: ["bordetella"], cadence: "Only in high-density or shelter settings" },
  ],
};

// Quick-pick vaccine buttons in the "Log a vaccination" form.
export const VACCINE_QUICK_PICKS = {
  dog: ["Rabies", "DHPP", "Bordetella", "Leptospirosis", "Lyme", "Canine influenza"],
  cat: ["Rabies", "FVRCP", "FeLV", "Chlamydia", "Bordetella"],
};
