import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import RetroCursor from "@/components/RetroCursor";

export const metadata: Metadata = {
  title: "AISANCE Navigation — AI-Powered Self-Healing Hazard Navigation",
  description: "AISANCE Navigation predicts potholes, detects road discomfort via WRMS vibration intelligence, and warns nearby vehicles in real time.",
  keywords: "AISANCE, road safety, pothole detection, hazard navigation, V2V, WRMS, AI mobility",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AuthProvider>
          {/* Global cursor — appears on every page */}
          <RetroCursor />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
