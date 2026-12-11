#!/usr/bin/env python3
from concurrent.futures import ThreadPoolExecutor, as_completed
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
NOTE_NAMES = ("C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B")
SHARP_TO_FLAT = {"Cs": "Db", "Ds": "Eb", "Fs": "Gb", "Gs": "Ab", "As": "Bb"}
REMOTE_LIBRARIES = (
    {
        "name": "mandolin",
        "base_url": "https://michaeleskin.com/abctools/soundfonts/mandolin_6/mandolin-mp3",
        "minimum_midi": 55,
        "maximum_midi": 95,
    },
    {
        "name": "ukulele",
        "base_url": "https://michaeleskin.com/abctools/soundfonts/fatboy_4/acoustic_guitar_steel-mp3",
        "minimum_midi": 60,
        "maximum_midi": 96,
    },
)
LIBRARY_METADATA = {
    "acoustic-guitar": {
        "directory": "acoustic_guitar",
        "source_url": None,
        "attribution": "Existing project acoustic guitar sample library",
        "license": "Not specified",
    },
    "mandolin": {
        "directory": "mandolin",
        "source_url": REMOTE_LIBRARIES[0]["base_url"],
        "attribution": "Mandolin soundfont samples hosted by Michael Eskin",
        "license": "Not specified by source",
    },
    "ukulele": {
        "directory": "ukulele",
        "source_url": REMOTE_LIBRARIES[1]["base_url"],
        "attribution": "FatBoy acoustic guitar steel soundfont samples hosted by Michael Eskin",
        "license": "Not specified by source",
    },
}


def filename_for_midi(midi):
    return f"{NOTE_NAMES[midi % 12]}{midi // 12 - 1}.mp3"


def midi_for_filename(filename):
    match = re.fullmatch(r"(C|Db|D|Eb|E|F|Gb|G|Ab|A|Bb|B)(-?\d+)\.mp3", filename)
    if not match:
        raise RuntimeError(f"Unexpected normalized sample name: {filename}")
    return (int(match.group(2)) + 1) * 12 + NOTE_NAMES.index(match.group(1))


def normalize_guitar_samples():
    directory = ROOT / "samples" / "acoustic_guitar"
    renamed = 0
    for source in directory.glob("*s.mp3"):
        match = re.fullmatch(r"([A-G])(\d+)s", source.stem)
        flat_name = SHARP_TO_FLAT.get(f"{match.group(1)}s") if match else None
        if not match or not flat_name:
            raise RuntimeError(f"Unexpected sharp sample name: {source.name}")
        destination = source.with_name(f"{flat_name}{match.group(2)}.mp3")
        if destination.exists():
            raise RuntimeError(f"Cannot normalize {source.name}: {destination.name} already exists")
        source.rename(destination)
        renamed += 1
    return renamed


def download_sample(library, midi):
    filename = filename_for_midi(midi)
    destination = ROOT / "samples" / library["name"] / filename
    if destination.exists():
        return "existing", destination

    destination.parent.mkdir(parents=True, exist_ok=True)
    request = Request(f"{library['base_url']}/{filename}", headers={"User-Agent": "Fretboard Companion sample fetcher"})
    with urlopen(request, timeout=30) as response:
        destination.write_bytes(response.read())
    return "downloaded", destination


def write_manifest():
    libraries = {}
    for library_id, metadata in LIBRARY_METADATA.items():
        directory = ROOT / "samples" / metadata["directory"]
        files = []
        for path in directory.glob("*.mp3"):
            files.append({
                "midi": midi_for_filename(path.name),
                "note": path.stem,
                "file": path.name,
                "bytes": path.stat().st_size,
            })
        files.sort(key=lambda item: item["midi"])
        if not files:
            raise RuntimeError(f"No samples found for {library_id}")
        libraries[library_id] = {
            "path": f"./samples/{metadata['directory']}",
            "minimumMidi": files[0]["midi"],
            "maximumMidi": files[-1]["midi"],
            "sourceUrl": metadata["source_url"],
            "attribution": metadata["attribution"],
            "license": metadata["license"],
            "files": files,
        }

    manifest = {
        "schemaVersion": 1,
        "noteConvention": "Flat accidentals with scientific pitch notation, for example Db4.mp3",
        "libraries": libraries,
    }
    json_text = json.dumps(manifest, indent=2, ensure_ascii=False) + "\n"
    (ROOT / "samples" / "manifest.json").write_text(json_text)
    (ROOT / "samples" / "manifest.js").write_text(f"export const SAMPLE_MANIFEST = {json_text.rstrip()};\n")
    return sum(len(library["files"]) for library in libraries.values())


def main():
    renamed = normalize_guitar_samples()
    jobs = []
    with ThreadPoolExecutor(max_workers=8) as executor:
        for library in REMOTE_LIBRARIES:
            for midi in range(library["minimum_midi"], library["maximum_midi"] + 1):
                jobs.append(executor.submit(download_sample, library, midi))

        downloaded = 0
        existing = 0
        for job in as_completed(jobs):
            status, path = job.result()
            if not path.stat().st_size:
                raise RuntimeError(f"Downloaded sample is empty: {path}")
            if status == "downloaded":
                downloaded += 1
            else:
                existing += 1

    sample_count = write_manifest()
    print(
        f"Normalized {renamed} guitar filenames; downloaded {downloaded} samples; "
        f"kept {existing} existing samples; indexed {sample_count} samples."
    )


if __name__ == "__main__":
    main()
