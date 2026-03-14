import type { Metadata } from "next";
import { ClerkProvider, SignInButton, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import "./globals.css";

export const metadata: Metadata = {
  title: "Romulus OpenClaw MVP",
  description: "MVP dashboard for OpenClaw deployment flow",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { userId } = await auth();

  return (
    <ClerkProvider>
      <html lang="en">
        <body>
          <header className="border-b border-slate-800 bg-slate-950 text-slate-100 px-6 py-3 flex items-center justify-between">
            <p className="font-semibold">romulus-openclaw</p>
            <div>
              {userId ? (
                <UserButton />
              ) : (
                <SignInButton mode="modal">
                  <button className="rounded bg-blue-600 px-3 py-1 text-sm">Sign in</button>
                </SignInButton>
              )}
            </div>
          </header>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
