import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Interview Assistant | Real-time Voice Practice",
  description: "Practice your interview skills with real-time voice conversations and get instant AI-powered evaluation, transcripts, and feedback.",
  keywords: [
    "AI interview",
    "mock interview",
    "interview practice",
    "voice interview",
    "AI evaluation",
    "Gemini AI interview",
    "tech interview prep",
    "behavioral interview",
    "career prep",
    "bot interview",
    "interview bot"
  ],
  authors: [{ name: "AI Interview Assistant" }],
  openGraph: {
    title: "AI Interview Assistant",
    description: "Real-time voice mock interviews with instant AI evaluation.",
    url: "https://your-domain.com",
    siteName: "AI Interview Assistant",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Interview Assistant",
    description: "Real-time voice mock interviews with instant AI evaluation.",
  },
  robots: "index, follow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* Microsoft Clarity */}
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "xm7fsvnx6v");
          `}
        </Script>

        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-33W5556GTQ"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
          
            gtag('config', 'G-33W5556GTQ');
          `}
        </Script>
      </head>
      <body>{children}</body>
    </html>
  );
}

