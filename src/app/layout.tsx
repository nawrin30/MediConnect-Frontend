import "./globals.css";
import type { Metadata } from "next";
export const metadata:Metadata={title:"MediConnect | Your Health, Our Priority",description:"Connect with trusted doctors and manage your healthcare."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
