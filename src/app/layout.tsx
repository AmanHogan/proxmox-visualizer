import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Proxmox Dashboard",
  description: "Live status for the homelab Proxmox cluster",
};

/**
 * Root layout shared by every route.
 * @param props.children the page content
 * @returns the root HTML document
 */
export default function RootLayout({ children }: { children: ReactNode }): React.JSX.Element {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
