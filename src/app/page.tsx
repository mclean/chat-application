"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, MessageCircle, Shield, Users } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

export default function LandingPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !displayName.trim()) return;

    setIsLoading(true);

    // In production, this would authenticate against a backend.
    // For the starter, we generate a local user identity.
    const userId = uuidv4();
    const user = {
      id: userId,
      username: username.trim(),
      displayName: displayName.trim(),
      lastSeen: Date.now(),
      online: true,
    };

    localStorage.setItem("chat_user", JSON.stringify(user));
    router.push("/chat");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      {/* Background gradient */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--color-bg-tertiary)_0%,_var(--color-bg-primary)_70%)]" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo & tagline */}
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/20">
            <MessageCircle className="h-8 w-8 text-accent" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">SecureChat</h1>
          <p className="mt-2 text-text-secondary">
            Private conversations, end-to-end encrypted
          </p>
        </div>

        {/* Auth form */}
        <form
          onSubmit={handleLogin}
          className="rounded-2xl border border-border bg-bg-secondary/80 p-8 shadow-2xl backdrop-blur-sm"
        >
          <div className="mb-6 space-y-4">
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-sm font-medium text-text-secondary"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                className="w-full rounded-xl border border-border bg-bg-input px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                required
              />
            </div>

            <div>
              <label
                htmlFor="displayName"
                className="mb-1.5 block text-sm font-medium text-text-secondary"
              >
                Display Name
              </label>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="How others will see you"
                className="w-full rounded-xl border border-border bg-bg-input px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-accent py-3 font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
          >
            {isLoading ? "Connecting..." : "Start Chatting"}
          </button>
        </form>

        {/* Feature badges */}
        <div className="mt-8 flex justify-center gap-6 text-sm text-text-muted">
          <div className="flex items-center gap-1.5">
            <Shield className="h-4 w-4 text-success" />
            <span>E2E Encrypted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-accent" />
            <span>Group Chats</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="h-4 w-4 text-warning" />
            <span>Zero Knowledge</span>
          </div>
        </div>
      </div>
    </div>
  );
}
