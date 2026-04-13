import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              type: "standard";
              shape: "pill" | "rectangular";
              theme: "outline" | "filled_blue";
              text: "signin_with" | "continue_with";
              size: "large" | "medium";
              width?: number;
            },
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onCredential: (credential: string) => Promise<void>;
}

export function GoogleSignInButton({ onCredential }: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setError("Google sign-in is unavailable until VITE_GOOGLE_CLIENT_ID is configured.");
      return;
    }

    let cancelled = false;
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );

    const initialise = () => {
      if (cancelled || !window.google || !containerRef.current) {
        return;
      }

      containerRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try {
            await onCredential(credential);
          } catch (nextError) {
            setError(nextError instanceof Error ? nextError.message : "Google sign-in failed");
          }
        },
      });

      window.google.accounts.id.renderButton(containerRef.current, {
        type: "standard",
        shape: "pill",
        theme: "outline",
        text: "continue_with",
        size: "large",
        width: 320,
      });
    };

    if (existingScript) {
      initialise();
      return () => {
        cancelled = true;
      };
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initialise;
    script.onerror = () => setError("Failed to load Google sign-in.");
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [onCredential]);

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="flex justify-center" />
      {error ? <p className="text-center text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
