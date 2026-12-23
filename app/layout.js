export const metadata = {
  title: "Sealed & Sweet Invites",
  description: "Interactive invitation websites from Sealed & Sweet Invites.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta property="og:title" content="Sealed & Sweet Invites" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&family=Italiana&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/css/showcase.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
