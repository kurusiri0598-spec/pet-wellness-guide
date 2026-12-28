import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { Component, lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/protected-route";
import { Toaster } from "./components/toaster";
import { convex } from "./lib/convex";

const Landing = lazy(() => import("./pages/landing"));
const Auth = lazy(() => import("./pages/auth"));
const Dashboard = lazy(() => import("./pages/dashboard"));
const Billing = lazy(() => import("./pages/billing"));
const NotFound = lazy(() => import("./pages/not-found"));

function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse text-muted-foreground">Loading...</div>
    </div>
  );
}

/** Catches a crash in the page tree and shows a short message instead of a blank screen. */
class ErrorBoundary extends Component {
  state = { hasError: false, message: "", stack: "" };

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error.message || "Unknown runtime error", stack: error.stack || "" };
  }

  componentDidCatch(error) {
    console.error("[Preview] Root crash:", error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <div className="max-w-lg text-center">
          <p className="text-sm font-semibold">Preview runtime error</p>
          <p className="mt-2 text-xs text-muted-foreground break-words">{this.state.message}</p>
          {this.state.stack && (
            <pre className="mt-3 text-left text-[10px] leading-4 text-muted-foreground/80 max-h-40 overflow-auto rounded border border-border/60 p-2">
              {this.state.stack}
            </pre>
          )}
        </div>
      </div>
    );
  }
}

export function App() {
  return (
    <ErrorBoundary>
      <ConvexAuthProvider client={convex}>
        <BrowserRouter>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/auth" element={<Auth redirectAfterAuth="/dashboard" />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/billing"
                element={
                  <ProtectedRoute>
                    <Billing />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <Toaster />
        </BrowserRouter>
      </ConvexAuthProvider>
    </ErrorBoundary>
  );
}
