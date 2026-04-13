import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Lock, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Chip } from "@/components/Chip";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_DOMAINS } from "@/lib/constants";

export function RegisterScreen() {
  const navigate = useNavigate();
  const { authLoading, isAuthenticated, loginWithGoogle, register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [preferredDomains, setPreferredDomains] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-10">
      <div className="mb-8">
        <p className="text-sm text-muted-foreground">Get started</p>
        <h1 className="text-2xl font-bold text-foreground">Create your account</h1>
      </div>

      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setError(null);

          if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
          }

          if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
            setError("Password must contain at least one letter and one number.");
            return;
          }

          if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
          }

          setSubmitting(true);

          try {
            await register({
              name,
              email,
              password,
              preferredDomains,
            });
            navigate("/profile", { replace: true });
          } catch (nextError) {
            setError(nextError instanceof Error ? nextError.message : "Registration failed");
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <label className="block space-y-2">
          <span className="text-sm font-medium text-foreground">Name</span>
          <div className="relative">
            <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your full name"
              className="pl-10"
              required
            />
          </div>
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-foreground">Email</span>
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="pl-10"
              required
            />
          </div>
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-foreground">Password</span>
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimum 8 characters"
              className="pl-10"
              required
            />
          </div>
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-foreground">Confirm password</span>
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Repeat password"
              className="pl-10"
              required
            />
          </div>
        </label>

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Preferred domains</p>
          <div className="flex flex-wrap gap-2">
            {DEFAULT_DOMAINS.map((domain) => (
              <Chip
                key={domain}
                active={preferredDomains.includes(domain)}
                onClick={() =>
                  setPreferredDomains((current) =>
                    current.includes(domain)
                      ? current.filter((item) => item !== domain)
                      : [...current, domain],
                  )
                }
              >
                {domain}
              </Chip>
            ))}
          </div>
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button className="w-full" type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <div className="my-6">
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
          </div>
        </div>

        <GoogleSignInButton
          onCredential={async (credential) => {
            setError(null);
            await loginWithGoogle(credential);
            navigate("/profile", { replace: true });
          }}
        />
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/auth/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
