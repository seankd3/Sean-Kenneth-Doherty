/**
 * AUTO-GENERATED FILE — DO NOT EDIT MANUALLY.
 * Lightweight summary for homepage / metadata without pulling full epoch tables.
 */

export interface AstronomySummary {
  totalFiled: number;
  totalObservations: number;
  totalBatches: number;
  totalFaults: number;
  wamoConfirmedObjects: number;
  medianRmsArcsec: number;
  minRmsArcsec: number;
  maxRmsArcsec: number;
  observatoryCode: string;
  observatoryName: string;
  telescope: string;
  submitter: string;
  lastFiledUtc: string;
  classCounts: Record<string, number>;
  featured: {
    id: string;
    orbitalClass: string;
    pixRms: number;
    montageSrc: string;
    montageWidth: number;
    montageHeight: number;
    blinkSrc: string;
    blinkWidth: number;
    blinkHeight: number;
  } | null;
}

export const astronomySummary: AstronomySummary = {
  "totalFiled": 31,
  "totalObservations": 393,
  "totalBatches": 4,
  "totalFaults": 0,
  "wamoConfirmedObjects": 31,
  "medianRmsArcsec": 0.0943,
  "minRmsArcsec": 0.0579,
  "maxRmsArcsec": 0.1405,
  "observatoryCode": "W84",
  "observatoryName": "Cerro Tololo-DECam",
  "telescope": "Victor M. Blanco 4-meter Telescope",
  "submitter": "Sean Kenneth Doherty",
  "lastFiledUtc": "2026-12-02T06:29:14.169267+00:00",
  "classCounts": {
    "Main-Belt Asteroid": 24,
    "Mars-Crosser": 2,
    "Hilda / Outer Belt": 1,
    "Jupiter L4 Trojan": 4
  },
  "featured": {
    "id": "AHT0027",
    "orbitalClass": "Jupiter L4 Trojan",
    "pixRms": 0.0769,
    "montageSrc": "/images/astronomy/AHT0027.webp",
    "montageWidth": 1512,
    "montageHeight": 504,
    "blinkSrc": "/images/astronomy/AHT0027-blink.webp",
    "blinkWidth": 179,
    "blinkHeight": 180
  }
};
