import type { Metadata } from "next"
import { Nav } from "@/components/nav"
import { Hero } from "@/components/hero"
import { About } from "@/components/about"
import { OnCamera } from "@/components/on-camera"
import { Details } from "@/components/details"
import { Contact } from "@/components/contact"
import { Footer } from "@/components/footer"

export const metadata: Metadata = {
  description: 'Florida-based commercial talent available for commercial, brand, and corporate productions across Florida.',
  title: "Frank Mesa | Commercial Talent — Archive",
  robots: { index: false, follow: false, noarchive: true },
  alternates: { canonical: "https://www.frankmesa.com/old" },
}

export default function Page() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <OnCamera />
        <Details />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
