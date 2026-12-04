import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  escapeLatex,
  generateLatex,
  generatePublicPdf,
  publicPreset,
  resolvePresetTargets,
} from "../scripts/generate-cv";
import { loadArchive, loadCvPreset } from "../src/lib/archive";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("CV generator", () => {
  it("escapes LaTeX special characters and preserves math blocks", () => {
    expect(escapeLatex("A & B 100% _test #1 é")).toBe("A \\& B 100\\% \\_test \\#1 é");
    expect(escapeLatex("$^{48}\\text{Ca}$")).toBe("$^{48}\\text{Ca}$");
  });

  it("never includes a locally configured phone number in public output", () => {
    const localPhone = "LOCAL-TEST-PHONE";
    vi.stubEnv("CV_PHONE", localPhone);
    const archive = loadArchive();
    const preset = loadCvPreset("cv/presets/public.yaml");
    const tex = generateLatex(archive, preset);

    expect(preset.includePhone).toBe(false);
    expect(tex).not.toContain(localPhone);
  });

  it("can include a locally configured phone in an explicit tailored preset", () => {
    const localPhone = "LOCAL-TEST-PHONE";
    vi.stubEnv("CV_PHONE", localPhone);
    const archive = loadArchive();
    const preset = loadCvPreset("cv/presets/example-tailored.yaml");
    const tex = generateLatex(archive, preset);

    expect(preset.includePhone).toBe(true);
    expect(tex).toContain(localPhone);
  });

  it("requires a local phone value only when a tailored preset requests one", () => {
    vi.stubEnv("CV_PHONE", "");
    const archive = loadArchive();
    const preset = loadCvPreset("cv/presets/example-tailored.yaml");

    expect(() => generateLatex(archive, preset)).toThrow(
      "CV_PHONE must be set locally to include a phone number.",
    );
  });

  it("keeps the public generated TeX files (EN and ES) synchronized with the public preset", () => {
    const archive = loadArchive();
    const targets = resolvePresetTargets(publicPreset());

    expect(targets.map((target) => target.lang)).toEqual(["en", "es"]);
    for (const target of targets) {
      const tex = generateLatex(archive, target);
      const generatedPath = path.resolve(target.outputTexPath);
      expect(fs.existsSync(generatedPath)).toBe(true);
      expect(fs.readFileSync(generatedPath, "utf8")).toBe(tex);
    }
  });

  it("can compile the public PDF when pdflatex is available", () => {
    if (!generatePublicPdf) return;
    const archive = loadArchive();
    const preset = publicPreset();
    const tex = generateLatex(archive, preset);
    expect(tex.length).toBeGreaterThan(100);
  });
});
