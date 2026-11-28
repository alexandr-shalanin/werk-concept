import { MotionConfig } from 'framer-motion'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { Hero } from './components/sections/Hero'
import { SeriesShowcase } from './components/sections/SeriesShowcase'
import { SwitchLab } from './components/sections/SwitchLab'
import { Craft } from './components/sections/Craft'

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen bg-surface text-ink">
        <Navbar />

        <main>
          <Hero />

          <SeriesShowcase />

          <SwitchLab />

          <Craft />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  )
}

export default App
