/**
 * AUTO-GENERATED FILE — DO NOT EDIT MANUALLY.
 * Lightweight summary for homepage / metadata without pulling full epoch tables.
 */

export interface DomainTally {
  domain: string;
  label: string;
  count: number;
}

export interface PipelineStats {
  totalVerified: number;
  minorPlanetsTotal: number;
  minorPlanetsFiled: number;
  minorPlanetsQueued: number;
  multidomainVerified: number;
  peakRatePerHr: number;
  multidomainBreakdown: DomainTally[];
}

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
  pipeline: PipelineStats;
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
  "pipeline": {
    "totalVerified": 34539,
    "minorPlanetsTotal": 239,
    "minorPlanetsFiled": 31,
    "minorPlanetsQueued": 208,
    "multidomainVerified": 34300,
    "peakRatePerHr": 600.5,
    "multidomainBreakdown": [
      {
        "domain": "changing_look_agn",
        "label": "Changing-Look AGN & Blazars",
        "count": 16305
      },
      {
        "domain": "lsb_galaxy",
        "label": "Ultra-Diffuse & LSB Galaxies",
        "count": 8108
      },
      {
        "domain": "optical_transient",
        "label": "Optical Transients & Supernovae",
        "count": 2204
      },
      {
        "domain": "variable_star",
        "label": "Variable Stars & Eclipsing Binaries",
        "count": 1393
      },
      {
        "domain": "compact_remnant",
        "label": "Exotic Compact Remnants (WD/CV/PCEB)",
        "count": 1208
      },
      {
        "domain": "strong_lens",
        "label": "Strong Gravitational Lenses",
        "count": 1085
      },
      {
        "domain": "radio_universe",
        "label": "Giant & High-z Radio Galaxies",
        "count": 932
      },
      {
        "domain": "dwarf_galaxy",
        "label": "Extreme Dwarf & Green Pea Galaxies",
        "count": 813
      },
      {
        "domain": "jwst_frontier",
        "label": "JWST High-z & Little Red Dots",
        "count": 553
      },
      {
        "domain": "technosignature",
        "label": "Optical SETI / Narrowband Lines",
        "count": 549
      },
      {
        "domain": "xray_ulx",
        "label": "X-Ray ULXs & Compact Accretors",
        "count": 460
      },
      {
        "domain": "hypervelocity_star",
        "label": "Hypervelocity & Unbound Halo Stars",
        "count": 374
      },
      {
        "domain": "exoplanet_transit",
        "label": "TESS Exoplanet Transits",
        "count": 204
      },
      {
        "domain": "outer_solar_system",
        "label": "Outer Solar System TNOs",
        "count": 91
      },
      {
        "domain": "gamma_counterpart",
        "label": "Fermi Gamma-Ray Counterparts",
        "count": 21
      }
    ]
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
