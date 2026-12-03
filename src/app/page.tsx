import { HeroSection } from "@/components/home/HeroSection";
import { ModulesGridSection } from "@/components/home/ModulesGridSection";
import { pythonBasicsTrack } from "@/data";

export default function HomePage() {
  return (
    <div className="overflow-x-clip">
      <HeroSection />
      <ModulesGridSection track={pythonBasicsTrack} />
    </div>
  );
}
