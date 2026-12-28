import { ArrowRight, LoaderCircle, Mail, UserX } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import logo from "../assets/logo.js";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../components/ui/input-otp";
import { useAuth } from "../lib/auth";

/** Only allow same-site paths as the post-login destination. */
function safeReturnTo(value, fallback = "/dashboard") {
  return value?.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

/** Email one-time-code sign-in page, with a guest option. */
export default function Auth({ redirectAfterAuth } = {}) {
  const { isLoading, isAuthenticated, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo"), redirectAfterAuth);
  const species = searchParams.get("species");

  const [step, setStep] = useState("signIn");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) navigate(returnTo);
  }, [isLoading, isAuthenticated, navigate, returnTo]);

  const handleSendCode = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const form = new FormData(event.currentTarget);
      await signIn("email-otp", form);
      setStep({ email: form.get("email") });
      setBusy(false);
    } catch (err) {
      console.error("Email sign-in error:", err);
      setError(err instanceof Error ? err.message : "Failed to send verification code. Please try again.");
      setBusy(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const form = new FormData(event.currentTarget);
      await signIn("email-otp", form);
      navigate(returnTo);
    } catch (err) {
      console.error("OTP verification error:", err);
      setError("The verification code you entered is incorrect.");
      setBusy(false);
      setCode("");
    }
  };

  const handleGuest = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn("anonymous");
      toast.success("Welcome in!");
      navigate(returnTo);
    } catch (err) {
      console.error("Guest login error:", err);
      setError(`Failed to sign in as guest: ${err instanceof Error ? err.message : "Unknown error"}`);
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 py-12">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -left-20 size-80 rounded-full bg-[var(--clay-sun)] opacity-30 blur-3xl" />
        <div className="absolute -right-24 bottom-0 size-96 rounded-full bg-[var(--clay-pink)] opacity-35 blur-3xl" />
      </div>

      <button
        type="button"
        onClick={() => navigate("/")}
        className="clay-sm relative z-10 mb-8 flex items-center gap-3 px-4 py-2.5"
      >
        <img src={logo} alt="Pet Wellness Guide" className="size-8 rounded-xl" />
        <span className="font-extrabold tracking-tight">Pet Wellness Guide</span>
      </button>

      <Card className="clay relative z-10 w-full max-w-md border-0 p-1">
        {step === "signIn" ? (
          <>
            <CardHeader className="text-center">
              <div className="clay-pill clay-butter mx-auto flex size-16 items-center justify-center">
                <span className="text-2xl">{species === "cat" ? "🐱" : species === "dog" ? "🐶" : "🐾"}</span>
              </div>
              <CardTitle className="mt-2 text-2xl font-extrabold">
                {species === "cat"
                  ? "Your cat's hub awaits"
                  : species === "dog"
                    ? "Your dog's hub awaits"
                    : "Welcome, pet parent"}
              </CardTitle>
              <CardDescription className="text-base">Enter your email to log in or sign up</CardDescription>
            </CardHeader>
            <form onSubmit={handleSendCode}>
              <CardContent>
                <div className="relative flex items-center gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute top-3.5 left-3.5 size-4 text-muted-foreground" />
                    <Input
                      name="email"
                      placeholder="name@example.com"
                      type="email"
                      className="clay-inset h-12 border-0 pl-10"
                      disabled={busy}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="clay-btn clay-peach h-12 border-0 px-5 text-primary-foreground"
                    disabled={busy}
                  >
                    {busy ? <LoaderCircle className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
                  </Button>
                </div>
                {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
                <div className="mt-6">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-[var(--card)] px-2 text-muted-foreground">Or</span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    className="clay-btn clay-blue mt-4 h-11 w-full border-0 font-bold text-[var(--clay-deep)]"
                    onClick={handleGuest}
                    disabled={busy}
                  >
                    <UserX className="size-4" />
                    Continue as guest
                  </Button>
                </div>
              </CardContent>
            </form>
          </>
        ) : (
          <>
            <CardHeader className="mt-4 text-center">
              <CardTitle className="text-2xl font-extrabold">Check your email</CardTitle>
              <CardDescription>We've sent a code to {step.email}</CardDescription>
            </CardHeader>
            <form onSubmit={handleVerify}>
              <CardContent className="pb-4">
                <input type="hidden" name="email" value={step.email} />
                <input type="hidden" name="code" value={code} />
                <div className="flex justify-center">
                  <InputOTP
                    value={code}
                    onChange={setCode}
                    maxLength={6}
                    disabled={busy}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && code.length === 6 && !busy) {
                        const form = event.target.closest("form");
                        if (form) form.requestSubmit();
                      }
                    }}
                  >
                    <InputOTPGroup>
                      {Array.from({ length: 6 }).map((_, index) => (
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                {error && <p className="mt-3 text-center text-sm text-destructive">{error}</p>}
                <p className="mt-4 text-center text-sm text-muted-foreground">
                  Didn't receive a code?{" "}
                  <button
                    type="button"
                    onClick={() => setStep("signIn")}
                    className="font-bold text-primary hover:underline"
                  >
                    Try again
                  </button>
                </p>
              </CardContent>
              <CardFooter className="flex-col gap-2">
                <Button
                  type="submit"
                  className="clay-btn clay-peach h-12 w-full border-0 font-bold text-primary-foreground"
                  disabled={busy || code.length !== 6}
                >
                  {busy ? (
                    <>
                      <LoaderCircle className="mr-2 size-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Verify code
                      <ArrowRight className="ml-2 size-4" />
                    </>
                  )}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setStep("signIn")} disabled={busy} className="w-full">
                  Use different email
                </Button>
              </CardFooter>
            </form>
          </>
        )}
        <div className="rounded-b-[calc(var(--radius)+0.5rem)] bg-[var(--secondary)] px-6 py-4 text-center text-xs text-[var(--clay-deep)]">
          Educational resource only — always consult a licensed veterinarian.
        </div>
      </Card>
    </div>
  );
}
