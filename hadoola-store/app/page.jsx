import Features from "@/components/common/Features";
import ShopGram from "@/components/common/ShopGram";
import Testimonials from "@/components/common/Testimonials";
import Footer1 from "@/components/footers/Footer1";
import Header1 from "@/components/headers/Header1";
import Topbar1 from "@/components/headers/Topbar1";
import Brands from "@/components/homes/multi-brand/Brands";
import Categories from "@/components/homes/multi-brand/Categories";
import Hero from "@/components/homes/multi-brand/Hero";
import Products from "@/components/homes/multi-brand/Products";

export const metadata = {
  title: "Kontainar - Premium Multi-Category Store | Shop All Products",
  description: "Your ultimate destination for premium products across all categories. Fashion, electronics, furniture, beauty, food, sports, baby products, and jewelry.",
};

export default function Home() {
  return (
    <>
      
            <Topbar1 />
      <Header1 />
      <Hero />
      <Categories />
      <Products />
      <Testimonials />
      <Brands />
      <ShopGram />
      <Features />
      <Footer1 />
      
    </>
  );
}
