export const metadata = {
  title: "Alpaca Health",
  description: "ABA Session Note Generator",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
