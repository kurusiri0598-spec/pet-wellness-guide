import { LoaderCircle, PawPrint } from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { useAuth } from "../lib/auth";

/**
 * Wraps a page that needs a signed-in user.
 * Shows a spinner while auth loads, and sends guests to /auth with a return path.
 */
export function ProtectedRoute({
  children,
  title = "Sign in to continue",
  description = "This page is only available to signed-in users.",
  redirectImmediately = false,
}) {
  const { isLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="clay flex size-16 items-center justify-center">
          <LoaderCircle className="size-7 animate-spin text-primary" />
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    const current = `${location.pathname}${location.search}`;
    const target = `/auth?returnTo=${encodeURIComponent(current)}`;
    if (redirectImmediately) return <Navigate to={target} replace />;
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-6">
        <Card className="clay w-full max-w-md border-0">
          <CardHeader className="text-center">
            <div className="flex justify-center">
              <div className="clay-pill clay-butter mb-4 flex size-14 items-center justify-center">
                <PawPrint className="size-6 text-[var(--clay-deep)]" />
              </div>
            </div>
            <CardTitle className="text-xl font-extrabold">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="text-center text-sm text-muted-foreground">
            You'll come straight back to this page once you're signed in.
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button
              className="clay-btn clay-peach h-11 w-full border-0 font-bold text-primary-foreground"
              onClick={() => navigate(target)}
            >
              Sign in
            </Button>
            <Button variant="ghost" className="w-full" onClick={() => navigate("/")}>
              Back to home
            </Button>
          </CardFooter>
        </Card>
      </main>
    );
  }

  return children;
}
