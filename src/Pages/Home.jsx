import Hero from "../components/Hero";
import Categories from "../components/Categories";
import Benefits from "../components/Benefits";
import FeaturedProducts from "../components/FeaturedProducts";
import TrustSection from "../components/TrustSection";

function Home() {
  return (
    <>
      <Hero />
      <Benefits />
      <Categories />
      <FeaturedProducts />
      <TrustSection />
    </>
  );
}

export default Home;
