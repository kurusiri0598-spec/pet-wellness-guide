import { useConvex, useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Cat,
  Check,
  CreditCard,
  Dog,
  House,
  LoaderCircle,
  LogOut,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import logo from "../assets/logo.js";
import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

const FREE_FEATURES = [
  { label: "1 pet profile", ok: true },
  { label: "10 AI assistant questions per day", ok: true },
  { label: "Vaccination tracker with core-vaccine coverage", ok: true },
  { label: "Daily diet log & meal tracking", ok: true },
  { label: "Health records timeline", ok: true },
  { label: "Multiple pets", ok: false },
  { label: "Unlimited AI questions", ok: false },
  { label: "Priority support", ok: false },
];

const PRO_FEATURES = [
  { label: "Unlimited pets — dogs & cats, all ages", ok: true },
  { label: "Unlimited AI assistant questions", ok: true },
  { label: "Everything in Free: vaccines, diet, health records", ok: true },
  { label: "Daily vaccine reminder runs (Trigger.dev)", ok: true },
  { label: "Ad-free assistant experience", ok: true },
  { label: "Priority support", ok: true },
];

function AccountMenu() {
  const { isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-10 w-10">
          <img src={logo} alt="Logo" width={32} height={32} className="rounded-lg" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuItem onClick={() => navigate("/")} className="cursor-pointer">
          <House className="mr-2 h-4 w-4" />
          Landing Page
        </DropdownMenuItem>
        {isAuthenticated && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/billing")} className="cursor-pointer">
              <CreditCard className="mr-2 h-4 w-4" />
              Plan &amp; billing
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleSignOut}
              className="cursor-pointer text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Billing() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const convex = useConvex();

  const subscription = useQuery(api.billingData.getSubscription, {});
  const [startingCheckout, setStartingCheckout] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const verifiedOnce = useRef(false);

  const isPro = subscription?.plan === "pro" && subscription.status === "active";

  // Handle the return trip from Stripe Checkout.
  useEffect(() => {
    const status = searchParams.get("status");
    const sessionId = searchParams.get("session_id");
    if (status === "success" && sessionId && !verifiedOnce.current) {
      verifiedOnce.current = true;
      setVerifying(true);
      convex
        .action(api.billing.verifyCheckout, { sessionId })
        .then((result) => {
          if (result.activated) {
            toast.success("Welcome to Pro! 🎉 Your account has been upgraded.");
          } else {
            toast.info(
              "Payment received — activation may take a moment. Refresh if your plan still shows Free.",
            );
          }
        })
        .catch((err) => {
          toast.error(err instanceof Error ? err.message : "Could not verify the payment");
        })
        .finally(() => {
          setVerifying(false);
          searchParams.delete("status");
          searchParams.delete("session_id");
          setSearchParams(searchParams, { replace: true });
        });
    } else if (status === "canceled") {
      toast.info("Checkout canceled — no charge was made.");
      searchParams.delete("status");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, convex]);

  const handleUpgrade = async () => {
    setStartingCheckout(true);
    try {
      const url = await convex.action(api.billing.createCheckoutSession, { origin: window.location.origin });
      window.location.href = url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start checkout", { duration: 7000 });
      setStartingCheckout(false);
    }
  };

  const handleManage = async () => {
    setStartingCheckout(true);
    try {
      const url = await convex.action(api.billing.createPortalSession, { origin: window.location.origin });
      window.location.href = url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not open billing settings", { duration: 7000 });
      setStartingCheckout(false);
    }
  };

  const periodEnd = subscription?.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <AccountMenu />
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate("/dashboard")} className="text-sm font-bold">
            ← Back to dashboard
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pb-16 sm:px-6">
        <div className="text-center">
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            {isPro ? "You're on Pro 🎉" : "Choose your plan"}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
            Every plan includes the full wellness toolkit — vaccines, diet, records and the AI assistant. Upgrade when
            your family of pets grows.
          </p>
          {verifying && (
            <p className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[var(--clay-deep)]">
              <LoaderSpin /> Verifying your payment…
            </p>
          )}
          {isPro && periodEnd && (
            <p className="mt-4 inline-flex flex-wrap items-center justify-center gap-2">
              <span className="clay-pill bg-[var(--clay-green)] px-3 py-1.5 text-xs font-bold text-[var(--clay-deep)]">
                <BadgeCheck className="mr-1 inline size-4" /> Pro · renews {periodEnd}
                {subscription?.cancelAtPeriodEnd ? " · cancels at period end" : ""}
              </span>
            </p>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Free plan */}
          <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="clay flex flex-col p-7">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Free</h2>
              {!isPro && (
                <span className="clay-pill bg-[var(--clay-blue)] px-3 py-1 text-xs font-bold text-[var(--clay-deep)]">
                  Your plan
                </span>
              )}
            </div>
            <p className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-black">$0</span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              The essentials for one pet — everything you need to stay on top of their health.
            </p>
            <ul className="mt-5 flex flex-1 flex-col gap-2.5">
              {FREE_FEATURES.map((feature) => (
                <li key={feature.label} className="flex items-start gap-2 text-sm">
                  {feature.ok ? (
                    <Check className="mt-0.5 size-4 shrink-0 text-[var(--clay-green)]" strokeWidth={3} />
                  ) : (
                    <X className="mt-0.5 size-4 shrink-0 text-muted-foreground/50" strokeWidth={3} />
                  )}
                  <span className={feature.ok ? "" : "text-muted-foreground/70 line-through"}>{feature.label}</span>
                </li>
              ))}
            </ul>
            <Button disabled className="clay-btn clay-inset mt-6 border-0 font-bold text-muted-foreground" variant="secondary">
              {isPro ? "Included" : "Current plan"}
            </Button>
          </motion.section>

          {/* Pro plan */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="clay relative flex flex-col bg-[var(--clay-peach)]/70 p-7 ring-2 ring-[var(--primary)]/30"
          >
            <span className="clay-btn clay-peach absolute -top-3 right-6 px-3 py-1 text-[11px] font-black text-primary-foreground">
              <Sparkles className="mr-1 inline size-3.5" /> Most popular
            </span>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Pro</h2>
              {isPro && (
                <span className="clay-pill bg-[var(--clay-green)] px-3 py-1 text-xs font-bold text-[var(--clay-deep)]">
                  <BadgeCheck className="mr-1 inline size-4" /> Active
                </span>
              )}
            </div>
            <p className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-black">$6</span>
              <span className="text-sm text-muted-foreground">/ month · cancel anytime</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              For families with more than one furry friend — or who just can't stop asking questions.
            </p>
            <ul className="mt-5 flex flex-1 flex-col gap-2.5">
              {PRO_FEATURES.map((feature) => (
                <li key={feature.label} className="flex items-start gap-2 text-sm font-medium">
                  <Check className="mt-0.5 size-4 shrink-0 text-[var(--clay-green)]" strokeWidth={3} />
                  <span>{feature.label}</span>
                </li>
              ))}
            </ul>
            {isPro ? (
              <Button
                onClick={handleManage}
                disabled={startingCheckout}
                className="clay-btn clay-butter mt-6 border-0 font-bold text-[var(--clay-deep)]"
              >
                {startingCheckout ? <LoaderSpin /> : null}
                Manage subscription
              </Button>
            ) : (
              <Button
                onClick={handleUpgrade}
                disabled={startingCheckout || verifying}
                className="clay-btn clay-peach mt-6 border-0 font-bold text-primary-foreground"
              >
                {startingCheckout ? <LoaderSpin /> : <Sparkles className="size-4" />}
                Upgrade to Pro — $6/mo
              </Button>
            )}
            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              Secure checkout by Stripe · US card payments · cancel anytime
            </p>
          </motion.section>
        </div>

        <section className="clay-sm flex flex-wrap items-center justify-center gap-6 p-6 text-sm font-bold text-[var(--clay-deep)]">
          <span className="flex items-center gap-2">
            <Dog className="size-5" /> <Cat className="size-5" /> Unlimited pet profiles
          </span>
          <span className="flex items-center gap-2">
            <Sparkles className="size-5" /> Unlimited AI guidance
          </span>
          <span className="flex items-center gap-2">
            <UtensilsCrossed className="size-5" /> Diet &amp; vaccine tracking
          </span>
        </section>
      </main>
    </div>
  );
}

function LoaderSpin() {
  return <LoaderCircle className="size-4 animate-spin" />;
}
