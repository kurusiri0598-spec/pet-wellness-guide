import { useAction, useQuery } from "convex/react";
import { Check, CreditCard, Crown, LoaderCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import logo from "../assets/logo.js";
import { Button } from "../components/ui/button";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

const FREE_FEATURES = [
  "1 pet profile",
  "Core vaccine tracking with due-date reminders",
  "Daily diet log and meal counter",
  "Health records timeline",
  "10 AI assistant questions per day",
];

const PRO_FEATURES = [
  "Everything in Free",
  "Unlimited pets — cats and dogs",
  "Unlimited AI assistant questions",
  "Growth chart with weight trends",
  "Priority email support",
];

/** Plans page: Free vs Pro cards and Stripe Checkout / billing portal buttons. */
export default function Billing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const subscriptionStatus = useQuery(api.subscriptions.getSubscriptionStatus, user ? { userId: user._id } : "skip");
  const createCheckoutSession = useAction(api.stripe.createCheckoutSession);
  const createPortalSession = useAction(api.stripe.createPortalSession);
  const [working, setWorking] = useState(null);

  const isPro = subscriptionStatus?.isPro === true;

  const startCheckout = async (plan) => {
    if (!user) {
      navigate("/auth?returnTo=%2Fbilling");
      return;
    }
    setWorking(plan);
    try {
      const result = await createCheckoutSession({
        plan,
        successUrl: `${window.location.origin}/billing?success=1`,
        cancelUrl: `${window.location.origin}/billing`,
      });
      if (result?.url) window.location.href = result.url;
      else toast.error("Could not start checkout — please try again");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start checkout — please try again");
    } finally {
      setWorking(null);
    }
  };

  const openPortal = async () => {
    if (!user) return;
    setWorking("portal");
    try {
      const result = await createPortalSession({
        returnUrl: `${window.location.origin}/billing`,
      });
      if (result?.url) window.location.href = result.url;
      else toast.error("Could not open the billing portal — please try again");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not open the billing portal — please try again");
    } finally {
      setWorking(null);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-5 py-10">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-20 size-80 rounded-full bg-[var(--clay-sun)] opacity-30 blur-3xl" />
        <div className="absolute -right-24 bottom-0 size-96 rounded-full bg-[var(--clay-pink)] opacity-35 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/dashboard" className="clay-sm flex items-center gap-2.5 px-3.5 py-2">
            <img src={logo} alt="Pet Wellness Guide" className="size-8 rounded-xl" />
            <span className="font-extrabold tracking-tight">Pet Wellness Guide</span>
          </Link>
          <Button variant="ghost" onClick={() => navigate("/dashboard")} className="font-bold">
            Back to dashboard
          </Button>
        </div>

        <div className="mt-10 text-center">
          <div className="clay-pill clay-butter mx-auto inline-flex items-center gap-2 px-4 py-2 text-[11px] font-black tracking-widest text-[var(--clay-deep)] uppercase">
            <Sparkles className="size-3.5" /> Plans
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Pick the plan that fits your family</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            Start free with one pet. Upgrade to Pro when you add more cats and dogs or want the growth chart and
            unlimited AI questions.
          </p>
        </div>

        {isPro && (
          <div className="clay clay-green mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-between gap-3 p-5 text-[var(--clay-deep)]">
            <div className="flex items-center gap-3">
              <Crown className="size-6" />
              <div>
                <p className="font-black">You're on Pro</p>
                <p className="text-sm opacity-80">
                  {subscriptionStatus?.plan ? `Plan: ${subscriptionStatus.plan}` : "All Pro features unlocked"}
                </p>
              </div>
            </div>
            <Button
              onClick={openPortal}
              disabled={working === "portal"}
              className="clay-btn border-0 bg-white font-bold text-[var(--clay-deep)]"
            >
              {working === "portal" ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <CreditCard className="size-4" />
              )}
              Manage subscription
            </Button>
          </div>
        )}

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {/* Free plan */}
          <section className="clay flex flex-col p-7">
            <h2 className="text-xl font-black">Free</h2>
            <p className="mt-1 text-sm text-muted-foreground">For your first pet</p>
            <p className="mt-5 text-4xl font-black tracking-tight">
              $0<span className="text-base font-bold text-muted-foreground"> / forever</span>
            </p>
            <ul className="mt-6 flex flex-1 flex-col gap-2.5">
              {FREE_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-[var(--clay-green-foreground,var(--primary))]" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(user ? "/dashboard" : "/auth?species=dog&returnTo=%2Fdashboard%3Fspecies%3Ddog")}
              className="clay-btn mt-7 h-12 border-0 bg-[var(--muted)] font-bold text-[var(--clay-deep)]"
            >
              {user ? "Go to dashboard" : "Start free"}
            </Button>
          </section>

          {/* Pro plan */}
          <section className="clay relative flex flex-col p-7">
            <div className="clay-pill clay-butter absolute -top-3 right-6 px-3 py-1 text-[11px] font-black text-[var(--clay-deep)] uppercase">
              Most popular
            </div>
            <h2 className="text-xl font-black">Pro</h2>
            <p className="mt-1 text-sm text-muted-foreground">For multi-pet families</p>
            <p className="mt-5 text-4xl font-black tracking-tight">
              $9<span className="text-base font-bold text-muted-foreground"> / month</span>
            </p>
            <ul className="mt-6 flex flex-1 flex-col gap-2.5">
              {PRO_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-[var(--clay-green-foreground,var(--primary))]" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              type="button"
              onClick={() => startCheckout("monthly")}
              disabled={working !== null || isPro}
              className="clay-btn clay-peach mt-7 h-12 border-0 font-bold text-primary-foreground"
            >
              {working === "monthly" ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Crown className="size-4" />
              )}
              {isPro ? "You're on Pro" : "Upgrade to Pro"}
            </Button>
          </section>
        </div>

        <p className="mx-auto mt-8 max-w-xl text-center text-xs leading-relaxed text-muted-foreground">
          Payments are handled securely by Stripe. You can cancel anytime from "Manage subscription". Prices in USD.
        </p>
      </div>
    </div>
  );
}
