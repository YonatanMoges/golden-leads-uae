import { db } from "@/lib/supabase";
import { useEffect, useState, type ReactNode } from "react";
export function Access({ children }: { children: ReactNode }) {
  const [user, set] = useState(""),
    [error, fail] = useState(false);
  useEffect(() => {
    const sub = db?.auth.onAuthStateChange((_, session) => set(session?.user.id || ""));
    return () => sub?.data.subscription.unsubscribe();
  }, []);
  if (!db)
    return (
      <>
        <div className="bg-muted px-5 py-2 text-xs">
          Demo · Saved in this browser only · Use fictional details
        </div>
        {children}
      </>
    );
  if (user)
    return (
      <div key={user}>
        <button className="m-3 underline" onClick={() => db?.auth.signOut()}>
          Sign out
        </button>
        {children}
      </div>
    );
  return (
    <form
      className="mx-auto mt-20 grid max-w-sm gap-4 p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        fail(
          Boolean(
            (
              await db?.auth.signInWithPassword({
                email: String(f.get("email")),
                password: String(f.get("password")),
              })
            )?.error,
          ),
        );
      }}
    >
      <h1>Staff sign in</h1>
      <input required type="email" name="email" placeholder="Email" />
      <input required type="password" name="password" placeholder="Password" />
      <button>Sign in</button>
      {error && "Sign in failed"}
    </form>
  );
}
