import "./globals.css";
import { AuthGate, AuthProvider } from "@/components/auth-provider";

export const metadata = {
  title: "Automotive Retail Portal",
  description: "Dealer management system for sales, service, inventory, and customer operations.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <AuthGate>{children}</AuthGate>
        </AuthProvider>
      </body>
    </html>
  );
}
