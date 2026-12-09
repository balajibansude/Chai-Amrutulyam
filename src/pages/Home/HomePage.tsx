import { BestSellers } from './BestSellers';
import { Blend } from './Blend';
import { ClosingCTA } from './ClosingCTA';
import { Collection } from './Collection';
import { Hero, TeaMarquee } from './Hero';
import { Intro } from './Intro';
import { StoryBand } from './Story';
import { Testimonials } from './Testimonials';

export default function HomePage() {
  return (
    <>
      <Hero />
      <TeaMarquee />
      <Intro />
      <Collection />
      <Blend />
      <BestSellers />
      <StoryBand />
      <Testimonials />
      <ClosingCTA />
    </>
  );
}
