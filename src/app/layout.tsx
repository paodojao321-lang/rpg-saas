import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Limiar — RPG Studio",
  description: "Crie mundos, conduza campanhas e descubra novas histórias.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
