import { HeroSection } from "@/components/home/HeroSection";
import { ModulesGridSection } from "@/components/home/ModulesGridSection";
import { getAllModules } from "@/data";

export default function HomePage() {
  const modules = getAllModules();

  return (
    <div className="overflow-x-clip">
      <HeroSection />
      <ModulesGridSection modules={modules} />
    </div>
  );
}
