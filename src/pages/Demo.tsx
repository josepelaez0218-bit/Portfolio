import { useParams } from "react-router-dom";
import ClothHero from "@/components/ClothHero";
import ImageTrailHero from "@/components/ImageTrailHero";
import MatterLetters from "@/components/MatterLetters";
import LabEditorial from "@/components/lab-essay/LabEditorial";

/**
 * /lab/:piece: one web animation alone on the screen, to try it live (and
 * to record it for the "On my own" row). cloth · trail · letters · hello
 */
const Demo = () => {
  const { piece } = useParams();
  // "Time to say hello" breaking up into dots, then me waving, in bitmap
  if (piece === "hello") return <LabEditorial mode="page" />;
  if (piece === "letters")
    return (
      <div
        className="fixed inset-0 bg-background text-foreground overflow-hidden"
        style={{ ["--background" as string]: "0 0% 0%", ["--foreground" as string]: "0 0% 100%" }}
      >
        <MatterLetters />
      </div>
    );
  if (piece === "trail")
    return (
      <div className="fixed inset-0 bg-[#F5F5F5] overflow-hidden">
        <ImageTrailHero />
      </div>
    );
  return (
    <div className="fixed inset-0 bg-[#F5F5F5] overflow-hidden">
      <ClothHero />
    </div>
  );
};

export default Demo;
