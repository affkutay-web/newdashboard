export const metadata = { title: "Cuttly Team Dashboard" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
return (
<html lang="en"><body>{children}</body></html>
);
}