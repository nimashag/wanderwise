import { Button } from '@base-ui/react'
import React from 'react'
import { Link } from 'react-router-dom'

function Hero() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-6 px-4 py-20 text-center sm:px-6 lg:px-8">
      <h1
      className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl mt-16">
        <span className="bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-500 bg-clip-text text-transparent">Discover Your Next Adventure with AI:</span> Personalized Itineraries at Your Fingertips</h1>
        <p className="max-w-2xl text-lg text-muted-foreground sm:text-xl">
        WanderWise is your ultimate travel companion, leveraging the power of AI to craft personalized itineraries that cater to your unique preferences. Whether you're a thrill-seeker, a culture enthusiast, or a relaxation aficionado, our platform ensures that every trip is tailored to you. Say goodbye to cookie-cutter travel plans and hello to unforgettable experiences designed just for you.
        </p>

        <Link to={'/create-trip'}>
          <Button>Get Started, It's Free!</Button>
        </Link>
    </div>
  )
}

export default Hero
