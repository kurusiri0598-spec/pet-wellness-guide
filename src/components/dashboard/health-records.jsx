import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { LoaderCircle, Plus, Sparkles, Trash2, TrendingUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Input, Textarea } from "../ui/input";
import { api } from "../../lib/api";
import { formatFullDate, todayISO } from "../../lib/dates";
import { HEALTH_RECORD_TYPES } from "../../content/assistant";
import { GrowthChart, ProFeatureNotice } from "./growth-chart";

const labelClass = "mb-1.5 block text-xs font-bold tracking-wide text-[var(--clay-deep)] uppercase";

/** Health records tab: Pro growth chart, records timeline and add-record form. */
export function HealthRecords({ pet, isPro }) {
  const records = useQuery(api.records.listHealthRecords, { petId: pet._id }) ?? [];
  const addHealthRecord = useMutation(api.records.addHealthRecord);
  const removeHealthRecord = useMutation(api.records.removeHealthRecord);

  const [recordType, setRecordType] = useState("checkup");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [recordDate, setRecordDate] = useState(todayISO());
  const [weight, setWeight] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await addHealthRecord({
        petId: pet._id,
        recordType,
        title: recordType === "weight" && weight ? `${weight} kg weigh-in` : title.trim(),
        details: details.trim() || undefined,
        weightValueKg: recordType === "weight" && weight ? Number(weight) : undefined,
        recordDate,
      });
      setTitle("");
      setDetails("");
      setWeight("");
      toast.success(recordType === "weight" ? "Weigh-in logged — the growth chart just updated! 📈" : "Record added");
    } catch {
      toast.error("Could not save — please try again");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Growth chart */}
      <section className="clay p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <TrendingUp className="size-5 text-primary" /> Growth chart
          </h2>
          {!isPro && (
            <span className="clay-pill bg-[var(--clay-sun)] px-3 py-1 text-xs font-black text-[var(--clay-deep)]">
              <Sparkles className="mr-1 inline size-3.5" /> PRO
            </span>
          )}
        </div>
        <div className="mt-4">
          {isPro ? <GrowthChart records={records} /> : <ProFeatureNotice feature="The growth chart" />}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Timeline */}
        <div className="flex flex-col gap-3">
          {records.length === 0 && (
            <div className="clay p-8 text-center text-sm text-muted-foreground">
              No health records yet. Track checkups, symptoms, medications and weight here.
            </div>
          )}
          <AnimatePresence initial={false}>
            {records.map((record) => {
              const type = HEALTH_RECORD_TYPES.find((item) => item.value === record.recordType);
              return (
                <motion.div
                  key={record._id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="clay-sm bg-[var(--card)] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`clay-pill px-3 py-1 text-[11px] font-bold text-[var(--clay-deep)] ${type.tint}`}
                        >
                          {type.label}
                        </span>
                        <span className="text-xs text-muted-foreground">{formatFullDate(record.recordDate)}</span>
                      </div>
                      <p className="mt-2 font-extrabold text-foreground">{record.title}</p>
                      {record.details && (
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{record.details}</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${record.title}`}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => removeHealthRecord({ id: record._id })}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Add record form */}
        <form onSubmit={handleSubmit} className="clay h-fit p-6">
          <h3 className="flex items-center gap-2 font-extrabold">
            <Plus className="size-5 text-primary" /> Add health record
          </h3>
          <div className="mt-4 flex flex-col gap-3">
            <div>
              <label className={labelClass}>Type</label>
              <div className="flex flex-wrap gap-1.5">
                {HEALTH_RECORD_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setRecordType(type.value)}
                    className={`clay-pill px-3 py-1.5 text-xs font-bold ${
                      recordType === type.value
                        ? `${type.tint} text-[var(--clay-deep)]`
                        : "bg-[var(--muted)] text-muted-foreground"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="rec-title" className={labelClass}>
                Title
              </label>
              <Input
                id="rec-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Annual checkup"
                className="clay-inset border-0"
                required={recordType !== "weight"}
              />
            </div>
            {recordType === "weight" && (
              <div>
                <label htmlFor="rec-weight" className={labelClass}>
                  Weight (kg)
                </label>
                <Input
                  id="rec-weight"
                  type="number"
                  step="0.1"
                  min="0"
                  value={weight}
                  onChange={(event) => setWeight(event.target.value)}
                  placeholder="e.g. 12.5"
                  className="clay-inset border-0"
                  required
                />
              </div>
            )}
            <div>
              <label htmlFor="rec-details" className={labelClass}>
                Details (optional)
              </label>
              <Textarea
                id="rec-details"
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                placeholder="Anything the vet said, symptoms you noticed…"
                className="clay-inset min-h-20 border-0"
              />
            </div>
            <div>
              <label htmlFor="rec-date" className={labelClass}>
                Date
              </label>
              <Input
                id="rec-date"
                type="date"
                value={recordDate}
                onChange={(event) => setRecordDate(event.target.value)}
                className="clay-inset border-0"
                required
              />
            </div>
            <Button
              type="submit"
              disabled={saving}
              className="clay-btn clay-peach mt-1 border-0 font-bold text-primary-foreground"
            >
              {saving ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}
              Save record
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
