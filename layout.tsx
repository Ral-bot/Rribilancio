export const metadata = {
  title: "Roulette – Ribilanciamento",
  description: "Suggeritore numeri basato su ribilanciamento statistico",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="min-h-dvh bg-white text-gray-900">{children}</body>
    </html>
  );
}
