import './App.css'
import Hero from './components/custom/Hero'
import DestinationCarousel from './components/custom/DestinationCarousel'
import FeaturedDestinations from './components/custom/FeaturedDestinations'
import HowItWorks from './components/custom/HowItWorks'
import CallToAction from './components/custom/CallToAction'

function App() {
  return (
    <>
      {/* Header is rendered by AppLayout */}
      <Hero />
      <DestinationCarousel />
      <FeaturedDestinations />
      <HowItWorks />
      <CallToAction />
    </>
  )
}

export default App
