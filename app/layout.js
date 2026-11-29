import "./globals.css";
import { PRODUCT_NAME } from "../product.config";

const other = process.env.NEXT_PUBLIC_OTHER_DEMO_URL;

export const metadata = {
  title: `${PRODUCT_NAME}: early-access demo for UK clinics`,
  description: "A working demo with a fictional London clinic. Nothing here is a real patient.",
  robots: { index: false, follow: false },
  ...(other ? { other: { "enquira-other-demo": other } } : {}),
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-GB">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400&family=Noto+Sans+Arabic:wght@400;500&family=Sora:wght@500;600&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
