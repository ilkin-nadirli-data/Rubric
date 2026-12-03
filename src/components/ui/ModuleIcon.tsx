import React from "react";
import {
  Boxes,
  Cpu,
  Database,
  FileCode2,
  FunctionSquare,
  GitBranch,
  Layers,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { ModuleIconName } from "@/types/rubric";

export function ModuleIcon({
  name,
  className = "h-5 w-5",
}: {
  name: ModuleIconName;
  className?: string;
}) {
  switch (name) {
    case "boxes":
      return <Boxes className={className} />;
    case "git-branch":
      return <GitBranch className={className} />;
    case "function-square":
      return <FunctionSquare className={className} />;
    case "database":
      return <Database className={className} />;
    case "file-code":
      return <FileCode2 className={className} />;
    case "layers":
      return <Layers className={className} />;
    case "shield-alert":
      return <ShieldAlert className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "cpu":
      return <Cpu className={className} />;
    default:
      return <Boxes className={className} />;
  }
}
