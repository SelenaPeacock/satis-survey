import "./globals.css";
import { Providers } from "@/app/providers";

export const metadata = {
  title: "SatisSurvey — Secure Anonymous Survey Platform",
  description: "A secure and anonymous satisfaction survey platform powered by Zama FHEVM. Submit encrypted ratings with complete privacy using fully homomorphic encryption technology.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}


