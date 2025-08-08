export const metadata = {
  title: "Alanna Cheng",
  description: "Personal site — travels + CV",
};

import "./../styles/globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
