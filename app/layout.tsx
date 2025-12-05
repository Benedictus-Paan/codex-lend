import { Inter } from "next/font/google";
import { Providers } from "./providers";  // ← Import dari ./providers
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

// Update metadata type
export const metadata: { 
  title: string; 
  description: string 
} = {
  title: "Sistem Perpustakaan",
  description: "Sistem manajemen perpustakaan sekolah",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}