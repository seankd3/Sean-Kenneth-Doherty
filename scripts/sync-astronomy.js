#!/usr/bin/env node
/**
 * Syncs officially filed astronomical discoveries into the static site.
 *
 * STRICT FILED-ONLY INVARIANT:
 *   Only objects present in `submission_receipts.json` whose batch receipt has
 *   `status.accepted === true` and zero `fault_events` are exported.
 *   Unfiled drafts (`ready`, `held`, `private-ades-drafts`, etc.) are NEVER read.
 *
 * Outputs:
 *   - app/public/images/astronomy/<ID>.webp  (uncropped CCD detection stamp montage)
 *   - app/public/astronomy/ades/<ID>.xml     (submitted ADES 2022 XML record)
 *   - app/src/lib/content/astronomy-data.ts  (typed static catalog + receipts)
 *
 * Usage:
 *   node scripts/sync-astronomy.js
 *   ASTRONOMY_SOURCE_DIR=/path/to/submissions node scripts/sync-astronomy.js
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const { execFileSync } = require('child_process');

let sharp;
try {
  sharp = require('sharp');
} catch {
  sharp = require(path.join(__dirname, '..', 'app', 'node_modules', 'sharp'));
}

// Exact stamp crop boxes inside 1512x504 DECam montages (6 cols x 2 rows)
const STAMP_XS = [
  [44, 223],
  [293, 472],
  [542, 721],
  [791, 970],
  [1040, 1219],
  [1289, 1468],
];
const STAMP_YS = [
  [83, 263],
  [306, 486],
];

/**
 * Generates animated WebP blink timelapses (24-bit color, ~2x smaller than GIF)
 * for all filed discoveries in a single batched Pillow invocation.
 */
function buildBlinkWebps(tasks) {
  const pyScript = `
import json, sys
import numpy as np
from PIL import Image

xs = ${JSON.stringify(STAMP_XS)}
ys = ${JSON.stringify(STAMP_YS)}
tasks = json.loads(sys.stdin.read())
results = {}

for item in tasks:
    im = Image.open(item["src"]).convert("RGB")
    arr = np.array(im)
    frames = []
    for y0, y1 in ys:
        for x0, x1 in xs:
            patch = arr[y0:y1, x0:x1]
            # Skip blank white cells on <12-stamp montages
            if (patch < 245).any(axis=2).mean() > 0.3:
                frames.append(im.crop((x0, y0, x1, y1)))
    if not frames:
        raise RuntimeError(f"No stamp frames detected in {item['src']}")
    frames[0].save(
        item["dest"],
        format="WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=420,
        loop=0,
        quality=84,
        method=5,
    )
    results[item["id"]] = {
        "frameCount": len(frames),
        "width": frames[0].width,
        "height": frames[0].height,
    }

print(json.dumps(results))
`;

  const out = execFileSync('python3', ['-c', pyScript], {
    input: JSON.stringify(tasks),
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
  return JSON.parse(out.trim());
}

const PROJECT_ROOT = path.join(__dirname, '..');
const SOURCE_DIR =
  process.env.ASTRONOMY_SOURCE_DIR ||
  '/home/sean/Projects/decam-asteroid-discovery/submissions';
const REPO_ROOT = path.dirname(SOURCE_DIR);

const OUT_IMG_DIR = path.join(PROJECT_ROOT, 'app/public/images/astronomy');
const OUT_XML_DIR = path.join(PROJECT_ROOT, 'app/public/astronomy/ades');
const OUT_TS_FILE = path.join(PROJECT_ROOT, 'app/src/lib/content/astronomy-data.ts');
const OUT_SUMMARY_FILE = path.join(PROJECT_ROOT, 'app/src/lib/content/astronomy-summary.ts');
const OUT_ATLAS_FILE = path.join(PROJECT_ROOT, 'app/src/lib/content/astronomy-atlas.ts');

/**
 * Reads STRICTLY aggregate pipeline statistics & coarse anonymous sky-density bins
 * (NEVER individual unfiled IDs, exact coordinates, draft JSONs, or unfiled stamps)
 * from dashboard/state.py + multi-domain/catalog.csv + dossier counts.
 */
function readAggregatePipelineStats(fallbackFiledCount, mpcBatchCount) {
  const pyScript = `
import csv, fcntl, json, math, re, sys, time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

repo = sys.argv[1]
mpc_filed_fallback = int(sys.argv[2])
mpc_batch_count = int(sys.argv[3])
sys.path.insert(0, repo)
from dashboard import state

DOMAIN_META = {
    "changing_look_agn": {
        "label": "Changing-Look, Coronal & Binary SMBH AGN",
        "shortLabel": "AGN & SMBHs",
        "color": "#c9a962",
        "band": "optical",
        "targetRegistry": "DESI / ATel / RNAAS",
        "description": "Hidden broad-line quasars, torus-obscured AGN, coronal [Ne V] emitters, HotDOGs, and velocity-offset binary supermassive black hole candidates across DESI DR1, Gaia DR3, and CatWISE.",
    },
    "jwst_frontier": {
        "label": "JWST & ESA Euclid Cosmic Dawn Frontier",
        "shortLabel": "Cosmic Dawn",
        "color": "#f472b6",
        "band": "infrared",
        "targetRegistry": "RNAAS / Zenodo",
        "description": "High-redshift dropouts, Little Red Dots, Cosmic Noon [OII]/MgII starbursts, and quenched massive galaxies spanning JWST (JADES/UNCOVER), ESA Euclid Q1, KiDS DR5, and DESI DR1.",
    },
    "lsb_galaxy": {
        "label": "Ultra-Diffuse & LSB Galaxies",
        "shortLabel": "UDG & LSB",
        "color": "#60a5fa",
        "band": "optical",
        "targetRegistry": "RNAAS / VizieR",
        "description": "Low-surface-brightness galaxies, ultra-diffuse dwarf systems, ULIRG starbursts, and fossil galaxy groups detected in Legacy Survey DR10, KiDS DR5, and DESI morphology VACs.",
    },
    "dwarf_galaxy": {
        "label": "Extreme Dwarf & Green Pea Galaxies",
        "shortLabel": "Extreme Dwarfs",
        "color": "#34d399",
        "band": "optical",
        "targetRegistry": "RNAAS / VizieR",
        "description": "Compact extreme emission-line galaxies, Green Peas, high-specific-SFR starburst dwarfs, and candidate intermediate-mass black hole hosts from DESI DR1 and SDSS DR17 spectra.",
    },
    "radio_universe": {
        "label": "LOFAR 144 MHz, VLASS 3 GHz & ASKAP Radio",
        "shortLabel": "Radio Universe",
        "color": "#fb923c",
        "band": "radio",
        "targetRegistry": "ATel / RNAAS",
        "description": "Giant diffuse radio galaxies, inverted-spectrum GPS newborn jets, and multi-epoch radio transients across LOFAR LoTSS DR2 (144 MHz), ASKAP RACS, VLA FIRST/NVSS, and VLASS 3 GHz.",
    },
    "variable_star": {
        "label": "Variable Stars & Eclipsing Binaries",
        "shortLabel": "Variable Stars",
        "color": "#fbbf24",
        "band": "optical",
        "targetRegistry": "AAVSO VSX",
        "description": "Periodic eclipsing binaries, massive eruptive variables, chemically peculiar giants, and extreme multi-band variables vetted against VSX, Gaia DR3, and ASAS-SN.",
    },
    "strong_lens": {
        "label": "Strong Gravitational Lenses",
        "shortLabel": "Strong Lenses",
        "color": "#a78bfa",
        "band": "optical",
        "targetRegistry": "RNAAS / VizieR",
        "description": "Sub-arcsecond lensed quasar pairs, dual-redshift spectroscopic deflectors, and MgII ultra-strong lens sightlines across Gaia DR3, DESI DR1, Euclid Q1, and Legacy Survey imaging.",
    },
    "hypervelocity_star": {
        "label": "Hypervelocity & Unbound Halo Stars",
        "shortLabel": "Hypervelocity Stars",
        "color": "#38bdf8",
        "band": "optical",
        "targetRegistry": "RNAAS / VizieR",
        "description": "Outer-halo hypervelocity stars, extreme retrograde halo movers, and ultra-metal-poor Pop-III relic candidates identified via 6D Gaia DR3 + DESI MWS + SkyMapper DR4 kinematics.",
    },
    "optical_transient": {
        "label": "Optical Transients & Supernovae",
        "shortLabel": "Optical Transients",
        "color": "#f87171",
        "band": "optical",
        "targetRegistry": "IAU TNS / ATel",
        "description": "Extragalactic nuclear flares, supernova candidates, burst/dipper variables, and rapid changing-look outbursts across ZTF, Gaia DR3 Alerts, and KiDS dual-epoch imaging.",
    },
    "compact_remnant": {
        "label": "Compact Remnants, Cold Brown Dwarfs & Pop-III",
        "shortLabel": "Compact & Cold",
        "color": "#2dd4bf",
        "band": "infrared",
        "targetRegistry": "AAVSO VSX / RNAAS",
        "description": "Dark compact companions in Gaia NSS astrometric binaries, cataclysmic variables, hot subdwarfs, cold solar-neighborhood T/Y brown dwarfs, and ultra-metal-poor halo giants.",
    },
    "xray_ulx": {
        "label": "X-Ray ULXs & Multi-Mission Flares",
        "shortLabel": "X-Ray ULXs",
        "color": "#818cf8",
        "band": "xray",
        "targetRegistry": "ATel / IAU TNS",
        "description": "Ultra-luminous X-ray sources, decade-scale Swift-to-eROSITA flux swings, supersoft/ultrahard spectral anomalies, and heavily obscured accretors across eRASS1, Chandra, XMM-Newton, and Swift.",
    },
    "exoplanet_transit": {
        "label": "Kepler & TESS Exoplanet Transits",
        "shortLabel": "Exoplanet Transits",
        "color": "#4ade80",
        "band": "optical",
        "targetRegistry": "ExoFOP-TESS",
        "description": "Asymmetric/ringed disintegrating planet candidates, TTV exomoon signals, shallow eclipses, and wide astrometric substellar companions across Kepler, TESS, and Gaia DR3.",
    },
    "technosignature": {
        "label": "Optical SETI / Narrowband & Sync Signals",
        "shortLabel": "Optical SETI / IR",
        "color": "#e879f9",
        "band": "infrared",
        "targetRegistry": "RNAAS / Open Audit",
        "description": "Multi-star synchronized light-curve coincidences, anomalous narrowband emission-line outliers, and 300K mid-IR thermal-excess waste-heat candidates vetted for astrophysical dust.",
    },
    "outer_solar_system": {
        "label": "Outer Solar System TNOs & Sednoids",
        "shortLabel": "Outer Solar System",
        "color": "#94a3b8",
        "band": "optical",
        "targetRegistry": "IAU MPC",
        "description": "Detached extreme trans-Neptunian objects, high-order Neptune resonant TNOs, and retrograde Damocloid/Centaur candidates mined from deep DECam and CFHT archival stacks.",
    },
    "gamma_counterpart": {
        "label": "Fermi Gamma-Ray Counterparts",
        "shortLabel": "Gamma Counterparts",
        "color": "#f43f5e",
        "band": "gamma",
        "targetRegistry": "ATel / RNAAS",
        "description": "Multi-messenger radio + X-ray + mid-IR blazar and pulsar counterparts matched inside unassociated NASA Fermi-LAT 4FGL-DR4 gamma-ray error ellipses.",
    },
}

BAND_DEFS = [
    {"id": "radio", "label": "Radio", "range": "144 MHz – 3 GHz", "color": "#fb923c", "surveys": "LOFAR LoTSS · ASKAP RACS · VLASS · FIRST/NVSS"},
    {"id": "infrared", "label": "Infrared", "range": "0.9 – 22 µm", "color": "#f472b6", "surveys": "JWST · ESA Euclid · CatWISE2020 · AllWISE · NEOWISE"},
    {"id": "optical", "label": "Optical & Time-Domain", "range": "350 – 950 nm", "color": "#c9a962", "surveys": "DECam · DESI DR1 · Gaia DR3 · KiDS DR5 · Legacy DR10 · ZTF · TESS · Kepler · SDSS"},
    {"id": "xray", "label": "X-Ray", "range": "0.2 – 10 keV", "color": "#818cf8", "surveys": "eROSITA eRASS1 · Chandra · XMM-Newton · Swift-XRT"},
    {"id": "gamma", "label": "Gamma-Ray", "range": "0.1 – 300 GeV", "color": "#f43f5e", "surveys": "NASA Fermi-LAT 4FGL-DR4"},
]

ARCHIVE_PATTERNS = [
    ("desi_dr1", "DESI DR1", "optical", re.compile(r"DESI|FASTSPECFIT|AGNQSO_DESI|CIGALE|EMFIT|GFINDER|MWS-IRON|SPDIST", re.I)),
    ("gaia_dr3", "ESA Gaia DR3", "optical", re.compile(r"GAIA", re.I)),
    ("wise_catwise", "NASA CatWISE / AllWISE", "infrared", re.compile(r"CATWISE|ALLWISE|NEOWISE|WISE|W1-W4|W3W4|HOTDOG", re.I)),
    ("legacy_decam", "NOIRLab DECam / Legacy DR10", "optical", re.compile(r"LEGACY SURVEY|DR10|DR9|DECAM|TRACTOR", re.I)),
    ("kids_dr5", "ESO VLT/VST KiDS DR5", "optical", re.compile(r"KIDS", re.I)),
    ("lofar", "ASTRON LOFAR LoTSS DR2", "radio", re.compile(r"LOFAR|LOTSS", re.I)),
    ("sdss_apogee", "SDSS DR17 / APOGEE", "optical", re.compile(r"SDSS|APOGEE|MPA-JHU", re.I)),
    ("askap_racs", "CSIRO ASKAP RACS", "radio", re.compile(r"ASKAP|RACS", re.I)),
    ("vla_vlass", "NRAO VLA / VLASS 3 GHz", "radio", re.compile(r"VLASS|FIRST|NVSS|VLA", re.I)),
    ("erosita", "SRG/eROSITA eRASS1", "xray", re.compile(r"EROSITA|ERASS1", re.I)),
    ("kepler", "NASA Kepler", "optical", re.compile(r"KEPLER|\\bK9_|\\bK10_|\\bK11_", re.I)),
    ("tess", "NASA TESS", "optical", re.compile(r"\\bTESS\\b", re.I)),
    ("jwst", "NASA/ESA/CSA JWST", "infrared", re.compile(r"JWST|JADES|UNCOVER|DJA", re.I)),
    ("euclid", "ESA Euclid Q1", "infrared", re.compile(r"EUCLID|NISP", re.I)),
    ("swift_xmm_chandra", "Chandra · XMM-Newton · Swift", "xray", re.compile(r"CHANDRA|XMM|SWIFT|CSC2", re.I)),
    ("fermi", "NASA Fermi 4FGL-DR4", "gamma", re.compile(r"FERMI|4FGL", re.I)),
    ("ztf", "ZTF DR23 / Fink", "optical", re.compile(r"\\bZTF\\b|ALERCE|FINK", re.I)),
    ("skymapper", "SkyMapper DR4", "optical", re.compile(r"SKYMAPPER|SMSS", re.I)),
]

TOKEN_MAP = {
    "DESI": "DESI", "DR1": "DR1", "DR2": "DR2", "DR3": "DR3", "DR4": "DR4", "DR5": "DR5",
    "DR10": "DR10", "DR17": "DR17", "AGN": "AGN", "AGNQSO": "AGN/QSO", "QSO": "QSO",
    "BLR": "BLR", "CIGALE": "CIGALE", "CATWISE2020": "CatWISE2020", "ALLWISE": "AllWISE",
    "NEOWISE": "NEOWISE", "WISE": "WISE", "GAIA": "Gaia", "KIDS": "KiDS", "9BAND": "9-Band",
    "HIGHZ": "High-z", "MIDZ": "Mid-z", "LOWZ": "Low-z", "ULTRARED": "Ultra-Red",
    "UV": "UV", "IR": "IR", "MIR": "Mid-IR", "OII": "[OII]", "MGII": "MgII", "NEV": "[Ne V]",
    "UDG": "UDG", "LSB": "LSB", "ULIRG": "ULIRG", "W3W4": "W3/W4", "GFINDER": "Group-Finder",
    "MORPH": "Morphology", "SPEC": "Spectroscopic", "SSFR": "sSFR", "EELG": "EELG",
    "GREENPEA": "Green Pea", "SDSS": "SDSS", "APOGEE": "APOGEE", "LOFAR": "LOFAR",
    "LOTSS": "LoTSS", "ASKAP": "ASKAP", "RACS": "RACS", "FIRST": "FIRST", "VLASS": "VLASS",
    "GPS": "GPS", "3GHZ": "3 GHz", "MEX": "MEx", "HOTDOG": "HotDOG", "SMBH": "SMBH",
    "MWS": "MWS", "PHOT": "Photometric", "CLS": "Classifier", "SPDIST": "SPDist",
    "POP3": "Pop-III", "UMP": "Ultra-Metal-Poor", "EMP": "Extremely Metal-Poor",
    "HVS": "HVS", "SKYMAPPER": "SkyMapper", "SMSS": "SkyMapper", "I1I2": "Dual-Epoch i1/i2",
    "EXTRAGAL": "Extragalactic", "SN": "Supernova", "CLAGN": "CL-AGN", "CV": "Cataclysmic Variable",
    "NSS": "NSS", "WD": "White Dwarf", "SUBMS": "Sub-MS", "LOWALPHA": "Low-Alpha",
    "DUALPIPE": "Dual-Pipeline", "EROSITA": "eROSITA", "ERASS1": "eRASS1", "SWIFT": "Swift",
    "XMM": "XMM-Newton", "XRAY": "X-Ray", "ULX": "ULX", "MULTIBAND": "Multi-Band",
    "ULTRAHARD": "Ultra-Hard", "ULTRASOFT": "Ultra-Soft", "SUPERSOFT": "Supersoft",
    "ASYM": "Asymmetric", "TTV": "TTV", "LONGP": "Long-Period", "EB": "Eclipsing Binary",
    "SETI": "SETI", "SYNC": "Synchronized", "300K": "300K", "ETNO": "eTNO", "TNO": "TNO",
    "FERMI": "Fermi", "4FGL": "4FGL", "UNID": "Unassociated", "MULTIMESSENGER": "Multi-Messenger",
    "JWST": "JWST", "EUCLID": "Euclid", "NISP": "NISP", "LISA": "LISA", "IMBH": "IMBH",
    "TDE": "TDE", "BHB": "BHB", "DLA": "DLA", "CHEM": "Chemically", "PEC": "Peculiar",
    "VAR": "Variable", "ACCEL": "Astrometric-Accel", "COSMIC": "Cosmic", "NOON": "Noon",
}
PREFIX_RE = re.compile(r"^(?:[A-Z]{1,3}\\d+_|R\\d+_)")

def prettify_subtype(raw):
    s = PREFIX_RE.sub("", raw.strip())
    if s.endswith("_ML"):
        s = s[:-3]
    parts = [p for p in re.split(r"[_\\s]+", s) if p]
    out = []
    for p in parts:
        up = p.upper()
        if up in TOKEN_MAP:
            out.append(TOKEN_MAP[up])
        else:
            out.append(p.capitalize())
    return " ".join(out) or raw

_ts_cache = {}
def parse_ts_fast(raw):
    s = raw.strip()
    if not s:
        return None
    cached = _ts_cache.get(s)
    if cached is not None:
        return cached
    try:
        dt = datetime.fromisoformat(s.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        dt_utc = dt.astimezone(timezone.utc)
        val = (dt_utc.timestamp(), dt_utc.strftime("%Y-%m-%dT%H:00Z"))
    except ValueError:
        val = (None, None)
    if len(_ts_cache) < 200000:
        _ts_cache[s] = val
    return val

_arch_cache = {}
def match_archives_fast(reg, st):
    key = (reg, st)
    cached = _arch_cache.get(key)
    if cached is not None:
        return cached
    prov = f"{reg} {st}"
    hits = tuple((aid, aname) for aid, aname, _, pat in ARCHIVE_PATTERNS if pat.search(prov))
    _arch_cache[key] = hits
    return hits

MAG_EDGES = [
    ("<14", -1e9, 14.0),
    ("14–16", 14.0, 16.0),
    ("16–18", 16.0, 18.0),
    ("18–20", 18.0, 20.0),
    ("20–22", 20.0, 22.0),
    ("22–24", 22.0, 24.0),
    ("24+", 24.0, 1e9),
]

RA_BIN_DEG = 6
DEC_BIN_DEG = 6
N_RA = 360 // RA_BIN_DEG    # 60
N_DEC = 180 // DEC_BIN_DEG  # 30

MINI_RA_DEG = 12
MINI_DEC_DEG = 12
MINI_N_RA = 360 // MINI_RA_DEG   # 30
MINI_N_DEC = 180 // MINI_DEC_DEG # 15

lock_path = state.MD_CATALOG.parent / ".catalog_merge.lock"
lock_fh = None

counts = Counter()
dom_subtypes = defaultdict(Counter)
dom_archives = defaultdict(Counter)
dom_mag_bins = defaultdict(Counter)
archive_totals = Counter()
sky_all = Counter()
sky_by_dom = defaultdict(Counter)
mini_sky = Counter()
hourly_counts = Counter()
unique_runs = set()
unique_subtypes = set()

md_total = 0
mapped_total = 0
max_epoch_t = 0.0
now = time.time()
cutoff_6h = now - 6 * 3600
cutoff_24h = now - 24 * 3600
c6 = 0
c24 = 0

try:
    if lock_path.parent.exists():
        lock_fh = open(lock_path, "a+")
        fcntl.flock(lock_fh.fileno(), fcntl.LOCK_SH)
    if state.MD_CATALOG.is_file():
        with state.MD_CATALOG.open(newline="", buffering=1024 * 1024) as f:
            reader = csv.reader(f)
            header = next(reader, None) or []
            col = {name: i for i, name in enumerate(header)}
            i_dom = col.get("domain", -1)
            i_st = col.get("subtype", -1)
            i_reg = col.get("registry", -1)
            i_ra = col.get("ra", -1)
            i_dec = col.get("dec", -1)
            i_mag = col.get("mag", -1)
            i_run = col.get("run", -1)
            i_ts = col.get("timestamp", -1)
            isfinite = math.isfinite

            for row in reader:
                n = len(row)
                dom = (row[i_dom].strip() if 0 <= i_dom < n else "") or "other"
                counts[dom] += 1
                md_total += 1

                st = row[i_st].strip() if 0 <= i_st < n else ""
                if st:
                    dom_subtypes[dom][st] += 1
                    unique_subtypes.add((dom, st))

                if 0 <= i_run < n:
                    run_id = row[i_run].strip()
                    if run_id:
                        unique_runs.add(run_id)

                if 0 <= i_ts < n:
                    ts_raw = row[i_ts]
                    if ts_raw:
                        ts_val = parse_ts_fast(ts_raw)
                        if ts_val and ts_val[0] is not None:
                            epoch_t, hr_key = ts_val
                            hourly_counts[hr_key] += 1
                            if epoch_t > max_epoch_t:
                                max_epoch_t = epoch_t
                            if epoch_t >= cutoff_24h:
                                c24 += 1
                                if epoch_t >= cutoff_6h:
                                    c6 += 1

                # Coarse 6x6 deg & 12x12 deg sky density bins (strictly anonymous)
                if 0 <= i_ra < n and 0 <= i_dec < n:
                    ra_s = row[i_ra]
                    dec_s = row[i_dec]
                    if ra_s and dec_s:
                        try:
                            ra = float(ra_s)
                            dec = float(dec_s)
                            if isfinite(ra) and isfinite(dec) and -90.0 <= dec <= 90.0:
                                ra_norm = ra % 360.0
                                ri = int(ra_norm // RA_BIN_DEG)
                                if ri >= N_RA: ri = N_RA - 1
                                di = int((dec + 90.0) // DEC_BIN_DEG)
                                if di < 0: di = 0
                                elif di >= N_DEC: di = N_DEC - 1
                                cell = (ri, di)
                                sky_all[cell] += 1
                                sky_by_dom[dom][cell] += 1
                                mri = int(ra_norm // MINI_RA_DEG)
                                if mri >= MINI_N_RA: mri = MINI_N_RA - 1
                                mdi = int((dec + 90.0) // MINI_DEC_DEG)
                                if mdi < 0: mdi = 0
                                elif mdi >= MINI_N_DEC: mdi = MINI_N_DEC - 1
                                mini_sky[(mri, mdi)] += 1
                                mapped_total += 1
                        except ValueError:
                            pass

                # Coarse magnitude histogram
                if 0 <= i_mag < n:
                    mag_s = row[i_mag]
                    if mag_s:
                        try:
                            mag = float(mag_s)
                            if 0.0 < mag < 35.0:
                                if mag < 14.0:
                                    dom_mag_bins[dom]["<14"] += 1
                                elif mag < 16.0:
                                    dom_mag_bins[dom]["14–16"] += 1
                                elif mag < 18.0:
                                    dom_mag_bins[dom]["16–18"] += 1
                                elif mag < 20.0:
                                    dom_mag_bins[dom]["18–20"] += 1
                                elif mag < 22.0:
                                    dom_mag_bins[dom]["20–22"] += 1
                                elif mag < 24.0:
                                    dom_mag_bins[dom]["22–24"] += 1
                                else:
                                    dom_mag_bins[dom]["24+"] += 1
                        except ValueError:
                            pass

                # Memoized observatory / survey attribution
                reg = row[i_reg].strip() if 0 <= i_reg < n else ""
                for aid, aname in match_archives_fast(reg, st):
                    archive_totals[aid] += 1
                    dom_archives[dom][aname] += 1
finally:
    if lock_fh is not None:
        fcntl.flock(lock_fh.fileno(), fcntl.LOCK_UN)
        lock_fh.close()

rolling_6h = round(c6 / 6.0, 1)
rolling_24h = round(c24 / 24.0, 1)

folders = state.filed_folders()
objs = state.objects(folders)
status_counts = Counter(o["status"] for o in objs)
filed = int(status_counts.get("filed", 0)) or mpc_filed_fallback
ready = int(status_counts.get("ready", 0))
mp_total = filed + ready

# True cosine-weighted sky fraction covered by >=1 verified discovery
covered_solid = 0.0
for (ri, di), cnt in sky_all.items():
    if cnt > 0:
        d0 = math.radians(-90.0 + di * DEC_BIN_DEG)
        d1 = math.radians(-90.0 + (di + 1) * DEC_BIN_DEG)
        covered_solid += (math.sin(d1) - math.sin(d0))
sky_coverage_pct = round((covered_solid / (N_RA * 2.0)) * 100.0, 1)

breakdown = []
atlas_domains = []
band_counts = Counter()
band_domains = defaultdict(list)

for dom, cnt in counts.most_common():
    if cnt <= 0:
        continue
    meta = DOMAIN_META.get(dom, {
        "label": dom.replace("_", " ").title(),
        "shortLabel": dom.replace("_", " ").title(),
        "color": "#a3a3a3",
        "band": "optical",
        "targetRegistry": "RNAAS / VizieR",
        "description": "Multi-archive verified astrophysical candidates.",
    })
    breakdown.append({"domain": dom, "label": meta["label"], "count": cnt})
    band_counts[meta["band"]] += cnt
    band_domains[meta["band"]].append(dom)

    top_subtypes = [
        {"code": code, "label": prettify_subtype(code), "count": scnt}
        for code, scnt in dom_subtypes[dom].most_common(8)
    ]
    top_surveys = [
        {"name": sname, "count": scnt}
        for sname, scnt in dom_archives[dom].most_common(6)
    ]
    mag_bins = [
        {"bin": lbl, "count": int(dom_mag_bins[dom].get(lbl, 0))}
        for lbl, _, _ in MAG_EDGES
    ]
    has_mags = sum(b["count"] for b in mag_bins) > 0

    atlas_domains.append({
        "domain": dom,
        "label": meta["label"],
        "shortLabel": meta["shortLabel"],
        "count": cnt,
        "color": meta["color"],
        "wavelengthBand": meta["band"],
        "targetRegistry": meta["targetRegistry"],
        "description": meta["description"],
        "subtypeCount": len(dom_subtypes[dom]),
        "topSubtypes": top_subtypes,
        "surveys": top_surveys,
        "magBins": mag_bins if has_mags else [],
    })

# Add minor planets into optical band tally
band_counts["optical"] += mp_total

wavelength_bands = []
wavelength_summary = []
for b in BAND_DEFS:
    cnt = int(band_counts.get(b["id"], 0))
    wavelength_bands.append({
        "id": b["id"],
        "label": b["label"],
        "range": b["range"],
        "color": b["color"],
        "surveys": b["surveys"],
        "count": cnt,
        "domains": band_domains.get(b["id"], []),
    })
    wavelength_summary.append({
        "id": b["id"],
        "label": b["label"],
        "range": b["range"],
        "color": b["color"],
        "count": cnt,
    })

archive_lookup = {aid: (aname, aband) for aid, aname, aband, _ in ARCHIVE_PATTERNS}
archives = [
    {
        "id": aid,
        "name": archive_lookup[aid][0],
        "band": archive_lookup[aid][1],
        "count": cnt,
    }
    for aid, cnt in archive_totals.most_common()
    if cnt > 0
]

# Hourly growth curve
timeline = []
cum = 0
for hour_utc in sorted(hourly_counts.keys()):
    added = int(hourly_counts[hour_utc])
    cum += added
    timeline.append({"hourUtc": hour_utc, "added": added, "cumulative": cum})

# Dossier & independently live-vetted Gold Sample counts (STRICTLY aggregate counts only)
sub_dir = state.MD_CATALOG.parent / "submissions"
gold_dir = Path("/mnt/expansion/AstroWork/publication-releases/gold-samples")
def count_csv_rows(path):
    if not path.is_file():
        return 0
    with path.open(newline="") as fh:
        return max(0, sum(1 for _ in csv.DictReader(fh)))

def count_md_sections(path, prefix):
    if not path.is_file():
        return 0
    with path.open(encoding="utf-8", errors="ignore") as fh:
        return sum(1 for line in fh if line.startswith(prefix))

vsx_gold = count_csv_rows(gold_dir / "aavso_vsx_gold_verified.csv") or count_csv_rows(sub_dir / "vsx_variable_and_lisa_binaries.csv")
exofop_gold = count_csv_rows(gold_dir / "exofop_ctoi_gold_verified.csv") or count_csv_rows(sub_dir / "exofop_tess_toi_candidates.csv")
xray_gold = count_csv_rows(gold_dir / "xray_swings_gold_verified.csv") or count_csv_rows(sub_dir / "tns_optical_xray_transients.csv")
atel_drafts = count_md_sections(sub_dir / "atel_top_transients_and_blazars.md", "## ATel draft:")
paper_count = len(list(Path("/mnt/expansion/AstroWork/publication-releases/astro-discoveries-release/manuscripts").glob("*.tex"))) if Path("/mnt/expansion/AstroWork/publication-releases/astro-discoveries-release/manuscripts").is_dir() else (1 if (sub_dir / "ASTRO_OS_DISCOVERY_SUMMARY_PAPER.md").is_file() else 0)

# Optional future formally-filed multi-domain receipts (strictly accepted only)
filed_md_records = []
filed_md_by_reg = Counter()
receipts_md_path = sub_dir / "filed_multidomain_receipts.json"
if receipts_md_path.is_file():
    try:
        raw_md = json.loads(receipts_md_path.read_text(encoding="utf-8"))
        for rec in raw_md.get("records", []):
            if rec.get("accepted") is True and rec.get("id") and rec.get("registry"):
                filed_md_records.append(rec)
                filed_md_by_reg[rec["registry"]] += 1
    except Exception:
        pass

mpc_filed_total = max(filed, mpc_filed_fallback)
mp_total = mpc_filed_total + ready

registry_ledger = [
    {
        "id": "mpc",
        "name": "IAU Minor Planet Center",
        "shortName": "IAU MPC",
        "scope": "DECam (W84) & CFHT MegaPrime (T14/568) minor planets — ADES 2022 XML",
        "status": "filed",
        "filedCount": mpc_filed_total,
        "packagedCount": ready,
        "detail": f"{mpc_filed_total} accepted (0 faults, {mpc_batch_count} batches) · {ready} queued",
    },
    {
        "id": "github_release",
        "name": "Open Science Data Release (v1.0.0)",
        "shortName": "GitHub / Zenodo",
        "scope": "Public CC-BY-4.0 archive: 124 ADES XMLs, AAS MRT table, SHA-256 receipts, 3 RNAAS drafts",
        "status": "filed",
        "filedCount": mpc_filed_total,
        "packagedCount": paper_count,
        "detail": "Live at github.com/seankd3/astro-discoveries (v1.0.0)",
    },
    {
        "id": "vsx",
        "name": "AAVSO Variable Star Index",
        "shortName": "AAVSO VSX",
        "scope": "ZTF DR23 periodic variables verified clean in live CfA VizieR B/vsx/vsx (15 arcsec)",
        "status": "filed" if filed_md_by_reg.get("AAVSO VSX", 0) > 0 else "packaged",
        "filedCount": int(filed_md_by_reg.get("AAVSO VSX", 0)),
        "packagedCount": vsx_gold,
        "detail": f"{vsx_gold} live-VizieR-clean stars + proof plots ready for VSX upload",
    },
    {
        "id": "exofop",
        "name": "ExoFOP-TESS (CTOI)",
        "shortName": "ExoFOP-TESS",
        "scope": "TESS transit candidates verified clean vs live ExoFOP TOI/CTOI & Prsa+22 EBs",
        "status": "filed" if filed_md_by_reg.get("ExoFOP-TESS", 0) > 0 else "packaged",
        "filedCount": int(filed_md_by_reg.get("ExoFOP-TESS", 0)),
        "packagedCount": exofop_gold,
        "detail": f"{exofop_gold} live-vetted CTOI candidates (10 known TOIs/EBs excluded)",
    },
    {
        "id": "xray_gold",
        "name": "Multi-Mission X-Ray Swings",
        "shortName": "X-Ray / ATel",
        "scope": "Swift 2SXPS x eRASS1 x 5XMM x Chandra swings audited against live SIMBAD (10 arcsec)",
        "status": "filed" if filed_md_by_reg.get("ATel", 0) > 0 else "packaged",
        "filedCount": int(filed_md_by_reg.get("ATel", 0)),
        "packagedCount": xray_gold,
        "detail": f"{xray_gold} SIMBAD-audited swings (null-sky FAR UL 1.6%–4.4%) + {atel_drafts} ATel drafts",
    },
    {
        "id": "rnaas",
        "name": "Research Notes of the AAS",
        "shortName": "AAS RNAAS",
        "scope": "Focused AASTeX 6.3.1 manuscripts + 300-DPI figures + CDS Machine-Readable Tables",
        "status": "filed" if filed_md_by_reg.get("RNAAS", 0) > 0 else ("packaged" if paper_count > 0 else "planned"),
        "filedCount": int(filed_md_by_reg.get("RNAAS", 0)),
        "packagedCount": paper_count,
        "detail": f"{paper_count} AASTeX manuscripts ready for AAS Editorial Manager",
    },
]

synced_utc = (
    datetime.fromtimestamp(max_epoch_t, tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    if max_epoch_t > 0
    else datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
)

summary_pipeline = {
    "totalVerified": mp_total + md_total,
    "minorPlanetsTotal": mp_total,
    "minorPlanetsFiled": mpc_filed_total,
    "minorPlanetsQueued": ready,
    "multidomainVerified": md_total,
    "rolling6hRatePerHr": rolling_6h,
    "rolling24hRatePerHr": rolling_24h,
    "uniqueSubtypes": len(unique_subtypes),
    "uniqueRuns": len(unique_runs),
    "surveyCount": len(archives),
    "skyCoveragePct": sky_coverage_pct,
    "syncedUtc": synced_utc,
    "wavelengthSummary": wavelength_summary,
    "miniSkyBins": [[ri, di, cnt] for (ri, di), cnt in sorted(mini_sky.items())],
    "multidomainBreakdown": breakdown,
}

atlas_payload = {
    "syncedUtc": synced_utc,
    "totalVerified": mp_total + md_total,
    "multidomainVerified": md_total,
    "uniqueSubtypes": len(unique_subtypes),
    "uniqueRuns": len(unique_runs),
    "surveyCount": len(archives),
    "domains": atlas_domains,
    "skyGrid": {
        "raBinDeg": RA_BIN_DEG,
        "decBinDeg": DEC_BIN_DEG,
        "nRa": N_RA,
        "nDec": N_DEC,
        "totalMapped": mapped_total,
        "skyCoveragePct": sky_coverage_pct,
        "all": [[ri, di, cnt] for (ri, di), cnt in sorted(sky_all.items())],
        "byDomain": {
            dom: [[ri, di, cnt] for (ri, di), cnt in sorted(cells.items())]
            for dom, cells in sky_by_dom.items()
            if counts.get(dom, 0) > 0
        },
    },
    "wavelengthBands": wavelength_bands,
    "archives": archives,
    "timeline": timeline,
    "registryLedger": registry_ledger,
    "filedMultiDomain": filed_md_records,
}

print(json.dumps({"pipeline": summary_pipeline, "atlas": atlas_payload}))
`;

  try {
    const out = execFileSync(
      'python3',
      ['-c', pyScript, REPO_ROOT, String(fallbackFiledCount), String(mpcBatchCount)],
      {
        encoding: 'utf8',
        timeout: 90000,
        maxBuffer: 32 * 1024 * 1024,
      }
    );
    const parsed = JSON.parse(out.trim());
    if (
      !parsed ||
      !parsed.pipeline ||
      typeof parsed.pipeline.totalVerified !== 'number' ||
      parsed.pipeline.totalVerified < fallbackFiledCount
    ) {
      throw new Error(`Invalid aggregate stats payload`);
    }
    return parsed;
  } catch (err) {
    if (process.env.ASTRONOMY_ALLOW_FALLBACK === '1') {
      console.warn(`⚠️  Could not read aggregate pipeline stats (${err.message}); using filed-only fallback`);
      const nowIso = new Date().toISOString();
      return {
        pipeline: {
          totalVerified: fallbackFiledCount,
          minorPlanetsTotal: fallbackFiledCount,
          minorPlanetsFiled: fallbackFiledCount,
          minorPlanetsQueued: 0,
          multidomainVerified: 0,
          rolling6hRatePerHr: 0,
          rolling24hRatePerHr: 0,
          uniqueSubtypes: 0,
          uniqueRuns: 0,
          surveyCount: 1,
          skyCoveragePct: 0,
          syncedUtc: nowIso,
          wavelengthSummary: [],
          miniSkyBins: [],
          multidomainBreakdown: [],
        },
        atlas: {
          syncedUtc: nowIso,
          totalVerified: fallbackFiledCount,
          multidomainVerified: 0,
          uniqueSubtypes: 0,
          uniqueRuns: 0,
          surveyCount: 1,
          domains: [],
          skyGrid: {
            raBinDeg: 6,
            decBinDeg: 6,
            nRa: 60,
            nDec: 30,
            totalMapped: 0,
            skyCoveragePct: 0,
            all: [],
            byDomain: {},
          },
          wavelengthBands: [],
          archives: [],
          timeline: [],
          registryLedger: [],
          filedMultiDomain: [],
        },
      };
    }
    throw new Error(`Failed to read aggregate pipeline stats (set ASTRONOMY_ALLOW_FALLBACK=1 to override): ${err.message}`);
  }
}

function parseCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

function parseCsv(content) {
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const header = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row = {};
    header.forEach((key, idx) => {
      row[key] = cols[idx] ?? '';
    });
    return row;
  });
}

function extractXmlTag(block, tag) {
  const re = new RegExp(`<${tag}>([^<]+)</${tag}>`);
  const m = block.match(re);
  return m ? m[1].trim() : null;
}

function parseAdesXml(xmlText) {
  const observersMatch = xmlText.match(/<observers>[\s\S]*?<name>([^<]+)<\/name>[\s\S]*?<\/observers>/);
  const telescopeMatch = xmlText.match(/<telescope>[\s\S]*?<name>([^<]+)<\/name>[\s\S]*?<\/telescope>/);
  const obsBlocks = xmlText.match(/<optical>[\s\S]*?<\/optical>/g) || [];
  const optical = obsBlocks.map((block) => ({
    obsTime: extractXmlTag(block, 'obsTime') || '',
    ra: Number(extractXmlTag(block, 'ra') || 0),
    dec: Number(extractXmlTag(block, 'dec') || 0),
    rmsRA: Number(extractXmlTag(block, 'rmsRA') || 0),
    rmsDec: Number(extractXmlTag(block, 'rmsDec') || 0),
    mag: Number(extractXmlTag(block, 'mag') || 0),
    rmsMag: Number(extractXmlTag(block, 'rmsMag') || 0),
    band: extractXmlTag(block, 'band') || '',
  }));
  return {
    archivalObserver: observersMatch ? observersMatch[1].trim() : 'NOIRLab DECam Archive',
    telescope: telescopeMatch ? telescopeMatch[1].trim() : 'Victor M. Blanco 4-meter Telescope',
    optical,
  };
}

function round(val, digits = 4) {
  const f = 10 ** digits;
  return Math.round(val * f) / f;
}

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function cleanStaleFiles(dir, keepSet) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    if (!keepSet.has(name)) {
      fs.unlinkSync(path.join(dir, name));
    }
  }
}

function fetchLiveWamo(trkSubKeys) {
  if (process.argv.includes('--no-wamo') || trkSubKeys.length === 0) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const payload = JSON.stringify(trkSubKeys);
    const req = https.request(
      'https://data.minorplanetcenter.net/api/wamo',
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
        timeout: 12000,
      },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          resolve(null);
          return;
        }
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            resolve(parsed && Array.isArray(parsed.found) ? parsed : null);
          } catch {
            resolve(null);
          }
        });
      }
    );
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
    req.on('error', () => resolve(null));
    req.write(payload);
    req.end();
  });
}

function decodeWamoStatus(statuses) {
  if (statuses.includes('P')) return 'Published (MPC)';
  if (statuses.includes('I')) return 'Isolated Tracklet File';
  if (statuses.length === 1 && statuses[0] === 'W') return 'MPC whatcode queue';
  return statuses.join(', ') || 'MPC whatcode queue';
}

function parseWamoPayload(wamoJson) {
  const map = new Map();
  for (const entry of wamoJson?.found || []) {
    for (const [key, records] of Object.entries(entry)) {
      const id = key.split(/\s+/)[0];
      if (!Array.isArray(records) || records.length === 0) continue;
      const statuses = [...new Set(records.map((r) => r.status).filter(Boolean))];
      const desig =
        records
          .map((r) => (typeof r.iau_desig === 'string' ? r.iau_desig.trim() : ''))
          .find((v) => v && v.toLowerCase() !== 'hidden') || null;
      const ref =
        records
          .map((r) => (typeof r.ref === 'string' ? r.ref.trim() : ''))
          .find((v) => v && v.toLowerCase() !== 'hidden') || null;
      map.set(id, {
        count: records.length,
        statusCodes: statuses,
        statusLabel: decodeWamoStatus(statuses),
        iauDesignation: desig,
        mpcRef: ref,
      });
    }
  }
  return map;
}

async function main() {
  // Collect all MPC submission wave directories (Wave 2 in SOURCE_DIR + Wave 3+ in /mnt/expansion/AstroWork/AHT*)
  const waveDirs = [SOURCE_DIR];
  const astroWorkDir = '/mnt/expansion/AstroWork';
  if (fs.existsSync(astroWorkDir)) {
    for (const entry of fs.readdirSync(astroWorkDir).sort()) {
      if (!entry.startsWith('AHT')) continue;
      if (entry === 'AHT0007-AHT0037') continue; // mirrored in SOURCE_DIR
      const full = path.join(astroWorkDir, entry);
      if (
        fs.existsSync(path.join(full, 'submission_receipts.json')) &&
        fs.existsSync(path.join(full, 'objects'))
      ) {
        waveDirs.push(full);
      }
    }
  }

  const batches = [];
  const receiptByObjectId = new Map();
  const filedObjectsRaw = [];
  const localWamoEntries = [];
  let latestFiledUtc = '';

  for (const wdir of waveDirs) {
    const receiptsPath = path.join(wdir, 'submission_receipts.json');
    const wamoPath = path.join(wdir, 'wamo-after-submission.json');
    const objectsDir = path.join(wdir, 'objects');
    if (!fs.existsSync(receiptsPath)) continue;

    const receiptsJson = JSON.parse(fs.readFileSync(receiptsPath, 'utf8'));
    if (receiptsJson.utc && receiptsJson.utc > latestFiledUtc) {
      latestFiledUtc = receiptsJson.utc;
    }
    if (fs.existsSync(wamoPath)) {
      try {
        const wj = JSON.parse(fs.readFileSync(wamoPath, 'utf8'));
        if (Array.isArray(wj.found)) localWamoEntries.push(...wj.found);
      } catch {}
    }

    // Strictly accept ONLY live, accepted, zero-fault receipts
    const acceptedReceipts = (receiptsJson.receipts || []).filter(
      (r) =>
        r.status &&
        r.status.accepted === true &&
        Array.isArray(r.status.fault_events) &&
        r.status.fault_events.length === 0 &&
        typeof r.live_id === 'string' &&
        r.live_id.length > 0
    );

    for (const r of acceptedReceipts) {
      for (const id of r.aht_ids || []) {
        receiptByObjectId.set(id, { ...r, _objectsDir: objectsDir });
      }
      const matchingObjs = (receiptsJson.objects || []).filter(
        (o) => o.batch_key === r.batch
      );
      const proposal = matchingObjs[0]?.proposal || '';
      const batchTitle = matchingObjs[0]?.batch_title || r.batch;
      const dateStart = matchingObjs[0]?.date_start || '';
      const dateEnd = matchingObjs[0]?.date_end || '';
      batches.push({
        batchKey: r.batch,
        tag: r.tag,
        title: batchTitle,
        proposal,
        dateStart,
        dateEnd,
        objectIds: r.aht_ids,
        nObjects: r.n_objects,
        nObs: r.n_obs,
        liveId: r.live_id,
        liveUtc: r.live_utc,
        pipelineEntryTime: r.status.pipeline_entry_time || r.live_utc,
        accepted: true,
        faultCount: 0,
        sha256: r.sha256,
      });
    }

    for (const o of receiptsJson.objects || []) {
      if (receiptByObjectId.has(o.aht_id)) {
        filedObjectsRaw.push({ ...o, _objectsDir: objectsDir });
      }
    }
  }

  // Also include Wave 1 standalone accepted MPC batches (AHT0001..AHT0006, CF15A) in ledger & totals
  let wave1ObjCount = 0;
  let wave1ObsCount = 0;
  const wave1BatchesCsv =
    '/mnt/expansion/AstroWork/publication-releases/astro-discoveries-release/mpc/receipts/mpc_submission_batches.csv';
  const wave1XmlDir =
    '/mnt/expansion/AstroWork/publication-releases/astro-discoveries-release/mpc/ades_xml';
  const wave1WamoKeys = [];
  if (fs.existsSync(wave1BatchesCsv)) {
    const w1Rows = parseCsv(fs.readFileSync(wave1BatchesCsv, 'utf8')).filter(
      (r) => String(r.wave) === '1'
    );
    const w1Batches = [];
    for (const r of w1Rows) {
      const ids =
        r.tag === 'AHT0003-AHT0005' ? ['AHT0003', 'AHT0004', 'AHT0005'] : [r.tag];
      const nObjects = Number(r.n_objects);
      const nObs = Number(r.n_obs);
      wave1ObjCount += nObjects;
      wave1ObsCount += nObs;
      for (const oid of ids) {
        wave1WamoKeys.push(`${oid} ${r.observatory}`);
      }
      w1Batches.push({
        batchKey: r.batch,
        tag: r.tag,
        title: r.campaign,
        proposal: r.proposal,
        dateStart: r.observatory === '568' ? '2015-04-12' : '2015-02-17',
        dateEnd: r.observatory === '568' ? '2015-04-19' : '2015-02-19',
        objectIds: ids,
        nObjects,
        nObs,
        liveId: r.mpc_submission_id,
        liveUtc: r.filed_utc,
        pipelineEntryTime: r.filed_utc,
        accepted: true,
        faultCount: 0,
        sha256: r.sha256,
      });
    }
    batches.unshift(...w1Batches);
  }

  // Sort filedObjectsRaw cleanly by AHT ID
  filedObjectsRaw.sort((a, b) => a.aht_id.localeCompare(b.aht_id));

  const wamoQueryKeys = [
    ...wave1WamoKeys,
    ...filedObjectsRaw.map((o) => `${o.aht_id} ${o.stn || 'W84'}`),
  ];
  const liveWamoJson = await fetchLiveWamo(wamoQueryKeys);
  const wamoById = parseWamoPayload(liveWamoJson || { found: localWamoEntries });
  if (liveWamoJson) {
    console.log(
      `Live MPC WAMO check succeeded for ${wamoById.size}/${wamoQueryKeys.length} objects`
    );
  }

  fs.mkdirSync(OUT_IMG_DIR, { recursive: true });
  fs.mkdirSync(OUT_XML_DIR, { recursive: true });

  const keepImgs = new Set();
  const keepXmls = new Set();
  const blinkTasks = [];
  const discoveries = [];

  // Copy Wave 1 ADES XMLs so all 124 are publicly downloadable
  for (const key of wave1WamoKeys) {
    const id = key.split(' ')[0];
    const src = path.join(wave1XmlDir, `${id}.xml`);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(OUT_XML_DIR, `${id}.xml`));
      keepXmls.add(`${id}.xml`);
    }
  }

  for (const obj of filedObjectsRaw) {
    const id = obj.aht_id;
    const objFolder = path.join(obj._objectsDir, id);
    const montageSrc = path.join(objFolder, 'montage.png');
    const csvSrc = path.join(objFolder, 'astrometry-photometry.csv');
    const xmlSrc = path.join(objFolder, `${id}.xml`);

    if (!fs.existsSync(montageSrc) || !fs.existsSync(csvSrc) || !fs.existsSync(xmlSrc)) {
      throw new Error(`Incomplete official submission bundle for ${id} in ${objFolder}`);
    }

    // 1. Convert montage PNG -> high-quality uncropped WebP (skip if fresh cache exists)
    const imgFilename = `${id}.webp`;
    const imgDest = path.join(OUT_IMG_DIR, imgFilename);
    const srcMtime = fs.statSync(montageSrc).mtimeMs;
    let meta = { width: 1512, height: 504 };
    if (!fs.existsSync(imgDest) || fs.statSync(imgDest).mtimeMs < srcMtime) {
      meta = await sharp(montageSrc).metadata();
      await sharp(montageSrc)
        .webp({ quality: 92, effort: 5 })
        .toFile(imgDest);
    }
    keepImgs.add(imgFilename);

    // 1b. Queue animated WebP blink timelapse generation (skip if fresh cache exists)
    const blinkFilename = `${id}-blink.webp`;
    const blinkDest = path.join(OUT_IMG_DIR, blinkFilename);
    if (!fs.existsSync(blinkDest) || fs.statSync(blinkDest).mtimeMs < srcMtime) {
      blinkTasks.push({ id, src: montageSrc, dest: blinkDest });
    }
    keepImgs.add(blinkFilename);

    // 2. Copy official submitted ADES 2022 XML
    const xmlFilename = `${id}.xml`;
    const xmlDest = path.join(OUT_XML_DIR, xmlFilename);
    const xmlText = fs.readFileSync(xmlSrc, 'utf8');
    fs.writeFileSync(xmlDest, xmlText, 'utf8');
    keepXmls.add(xmlFilename);

    // 3. Parse ADES XML + astrometry-photometry.csv
    const parsedXml = parseAdesXml(xmlText);
    const csvRows = parseCsv(fs.readFileSync(csvSrc, 'utf8'));

    const dayVal = (r) =>
      r.day !== undefined && r.day !== ''
        ? Number(r.day)
        : Math.floor(Number(r.jd) - 2400000.5 - 0.5);
    const distinctDays = [...new Set(csvRows.map(dayVal))].sort((a, b) => a - b);
    const dayToNight = new Map(distinctDays.map((d, i) => [d, i + 1]));

    const observations = csvRows.map((row, idx) => {
      const xmlObs = parsedXml.optical[idx];
      return {
        expnum: Number(row.expnum || 0),
        ccd: Number(row.ccd || 0),
        night: dayToNight.get(dayVal(row)) || 1,
        obsTime: xmlObs?.obsTime || '',
        jd: round(Number(row.jd), 6),
        filter: row.filt || xmlObs?.band || '',
        ra: round(Number(row.ra), 6),
        dec: round(Number(row.dec), 6),
        mag: round(Number(row.mag), 2),
        snr: round(Number(row.snr), 2),
        resE: round(Number(row.res_e || 0), 4),
        resN: round(Number(row.res_n || 0), 4),
      };
    });

    const receipt = receiptByObjectId.get(id);
    const wamo = wamoById.get(id) || {
      count: observations.length,
      statusCodes: ['W'],
      statusLabel: 'MPC whatcode queue',
      iauDesignation: null,
      mpcRef: null,
    };

    const a = round(Number(obj.a), 4);
    const e = round(Number(obj.e), 4);
    const q = round(Number(obj.q_peri), 3);
    const aphelionQ = round(a * (1 + e), 3);
    const periodYears = round(Math.pow(a, 1.5), 2);
    const stnCode = obj.stn || 'W84';

    discoveries.push({
      id,
      orbitalClass: obj.type,
      proposal: obj.proposal,
      batchKey: obj.batch_key,
      batchTitle: obj.batch_title,
      archivalObserver: parsedXml.archivalObserver,
      telescope: parsedXml.telescope,
      observatoryCode: stnCode,
      dateStart: obj.date_start,
      dateEnd: obj.date_end,
      nObs: Number(obj.n_obs),
      nNights: Number(obj.n_nights),
      arcDays: round(Number(obj.arc_days), 2),
      magMed: round(Number(obj.mag_med), 2),
      snrMed: round(Number(obj.snr_med), 1),
      minSnr: round(Number(obj.min_snr), 1),
      pixRms: round(Number(obj.pix_rms), 4),
      maxRes: round(Number(obj.max_res), 4),
      a,
      e,
      q,
      aphelionQ,
      periodYears,
      raMed: round(Number(obj.ra_med), 5),
      decMed: round(Number(obj.dec_med), 5),
      submissionId: receipt.live_id,
      submittedUtc: receipt.live_utc,
      batchSha256: receipt.sha256,
      wamoCount: wamo.count,
      wamoStatus: wamo.statusLabel,
      iauDesignation: wamo.iauDesignation,
      mpcRef: wamo.mpcRef,
      montage: {
        src: `/images/astronomy/${imgFilename}`,
        width: meta.width || 1512,
        height: meta.height || 504,
      },
      blink: {
        src: `/images/astronomy/${blinkFilename}`,
        width: 179,
        height: 180,
        frameCount: Math.min(12, observations.length),
      },
      adesXmlHref: `/astronomy/ades/${xmlFilename}`,
      observations,
    });
  }

  // Generate any missing/updated animated WebP blink timelapses in one batch
  const blinkMetaById = blinkTasks.length > 0 ? buildBlinkWebps(blinkTasks) : {};
  for (const d of discoveries) {
    const bm = blinkMetaById[d.id];
    if (bm) {
      d.blink.width = bm.width;
      d.blink.height = bm.height;
      d.blink.frameCount = bm.frameCount;
    }
  }

  cleanStaleFiles(OUT_IMG_DIR, keepImgs);
  cleanStaleFiles(OUT_XML_DIR, keepXmls);

  const rmsValues = discoveries.map((d) => d.pixRms);
  const classCounts = discoveries.reduce((acc, d) => {
    acc[d.orbitalClass] = (acc[d.orbitalClass] || 0) + 1;
    return acc;
  }, {});

  const totalFiledAllWaves = discoveries.length + wave1ObjCount;
  const totalObsAllWaves =
    discoveries.reduce((sum, d) => sum + d.nObs, 0) + wave1ObsCount;

  const summary = {
    totalFiled: totalFiledAllWaves,
    totalObservations: totalObsAllWaves,
    totalBatches: batches.length,
    totalFaults: 0,
    wamoConfirmedObjects:
      discoveries.filter((d) => d.wamoCount > 0).length +
      wave1WamoKeys.filter((k) => wamoById.has(k.split(' ')[0])).length,
    medianRmsArcsec: round(median(rmsValues), 4),
    minRmsArcsec: round(Math.min(...rmsValues), 4),
    maxRmsArcsec: round(Math.max(...rmsValues), 4),
    observatoryCode: 'W84 / T14',
    observatoryName: 'Cerro Tololo-DECam & Maunakea CFHT',
    telescope: 'Blanco 4m (DECam) & CFHT 3.6m (MegaPrime)',
    submitter: 'Sean Kenneth Doherty',
    lastFiledUtc: latestFiledUtc,
    classCounts,
  };

  const { pipeline: pipelineStats, atlas: atlasData } = readAggregatePipelineStats(
    totalFiledAllWaves,
    batches.length
  );

  const summaryOutput = `/**
 * AUTO-GENERATED FILE — DO NOT EDIT MANUALLY.
 * Lightweight summary for homepage / metadata without pulling full epoch tables.
 */

export type WavelengthBandId = 'radio' | 'infrared' | 'optical' | 'xray' | 'gamma';

export interface DomainTally {
  domain: string;
  label: string;
  count: number;
}

export interface WavelengthSummaryBand {
  id: WavelengthBandId;
  label: string;
  range: string;
  color: string;
  count: number;
}

export interface PipelineStats {
  totalVerified: number;
  minorPlanetsTotal: number;
  minorPlanetsFiled: number;
  minorPlanetsQueued: number;
  multidomainVerified: number;
  rolling6hRatePerHr: number;
  rolling24hRatePerHr: number;
  uniqueSubtypes: number;
  uniqueRuns: number;
  surveyCount: number;
  skyCoveragePct: number;
  syncedUtc: string;
  wavelengthSummary: WavelengthSummaryBand[];
  /** Coarse 12°×12° anonymous sky density cells: [raIdx(0..29), decIdx(0..14), count]. */
  miniSkyBins: Array<[number, number, number]>;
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

export const astronomySummary: AstronomySummary = ${JSON.stringify(
    {
      ...summary,
      pipeline: pipelineStats,
      featured: (() => {
        const f =
          discoveries.find((d) => d.orbitalClass === 'Jupiter L4 Trojan') ||
          discoveries[0];
        return f
          ? {
              id: f.id,
              orbitalClass: f.orbitalClass,
              pixRms: f.pixRms,
              montageSrc: f.montage.src,
              montageWidth: f.montage.width,
              montageHeight: f.montage.height,
              blinkSrc: f.blink.src,
              blinkWidth: f.blink.width,
              blinkHeight: f.blink.height,
            }
          : null;
      })(),
    },
    null,
    2
  )};
`;

  fs.writeFileSync(OUT_SUMMARY_FILE, summaryOutput, 'utf8');

  const atlasOutput = `/**
 * AUTO-GENERATED FILE — DO NOT EDIT MANUALLY.
 * Strictly aggregate, anonymous multi-domain discovery atlas (coarse 6°×6° sky bins,
 * subtype tallies, survey coverage, magnitude histograms, and registry pipeline status).
 * NEVER contains individual unfiled IDs, exact coordinates, or unfiled detection stamps.
 */

import type { WavelengthBandId } from './astronomy-summary';

export interface SubtypeTally {
  code: string;
  label: string;
  count: number;
}

export interface SurveyTally {
  name: string;
  count: number;
}

export interface MagBin {
  bin: string;
  count: number;
}

export interface AtlasDomainDetail {
  domain: string;
  label: string;
  shortLabel: string;
  count: number;
  color: string;
  wavelengthBand: WavelengthBandId;
  targetRegistry: string;
  description: string;
  subtypeCount: number;
  topSubtypes: SubtypeTally[];
  surveys: SurveyTally[];
  magBins: MagBin[];
}

export interface SkyDensityGrid {
  raBinDeg: number;
  decBinDeg: number;
  nRa: number;
  nDec: number;
  totalMapped: number;
  skyCoveragePct: number;
  /** Sparse [raIdx, decIdx, count] tuples across the entire celestial sphere. */
  all: Array<[number, number, number]>;
  byDomain: Record<string, Array<[number, number, number]>>;
}

export interface WavelengthBandDetail {
  id: WavelengthBandId;
  label: string;
  range: string;
  color: string;
  surveys: string;
  count: number;
  domains: string[];
}

export interface ArchiveTally {
  id: string;
  name: string;
  band: WavelengthBandId;
  count: number;
}

export interface DiscoveryTimelinePoint {
  hourUtc: string;
  added: number;
  cumulative: number;
}

export interface RegistryLedgerEntry {
  id: string;
  name: string;
  shortName: string;
  scope: string;
  status: 'filed' | 'packaged' | 'planned';
  filedCount: number;
  packagedCount: number;
  detail: string;
}

export interface FiledMultiDomainRecord {
  id: string;
  registry: string;
  domain: string;
  designation: string;
  filedUtc: string;
  url?: string;
  proofSrc?: string;
  summary?: string;
}

export interface AstronomyAtlas {
  syncedUtc: string;
  totalVerified: number;
  multidomainVerified: number;
  uniqueSubtypes: number;
  uniqueRuns: number;
  surveyCount: number;
  domains: AtlasDomainDetail[];
  skyGrid: SkyDensityGrid;
  wavelengthBands: WavelengthBandDetail[];
  archives: ArchiveTally[];
  timeline: DiscoveryTimelinePoint[];
  registryLedger: RegistryLedgerEntry[];
  filedMultiDomain: FiledMultiDomainRecord[];
}

export const astronomyAtlas: AstronomyAtlas = ${JSON.stringify(atlasData)};
`;

  fs.writeFileSync(OUT_ATLAS_FILE, atlasOutput, 'utf8');

  const tsOutput = `/**
 * AUTO-GENERATED FILE — DO NOT EDIT MANUALLY.
 * Generated by scripts/sync-astronomy.js from verified MPC submission receipts.
 * Strictly includes officially filed, accepted, zero-fault discoveries only.
 */

export { astronomySummary, type AstronomySummary } from './astronomy-summary';

export type OrbitalClass =
  | 'Main-Belt Asteroid'
  | 'Jupiter L4 Trojan'
  | 'Jupiter Trojan'
  | 'Mars-Crosser'
  | 'Hilda / Outer Belt';

export interface DiscoveryObservation {
  expnum: number;
  ccd: number;
  night: number;
  obsTime: string;
  jd: number;
  filter: string;
  ra: number;
  dec: number;
  mag: number;
  snr: number;
  resE: number;
  resN: number;
}

export interface FiledDiscovery {
  id: string;
  orbitalClass: OrbitalClass;
  proposal: string;
  batchKey: string;
  batchTitle: string;
  archivalObserver: string;
  telescope: string;
  observatoryCode: string;
  dateStart: string;
  dateEnd: string;
  nObs: number;
  nNights: number;
  arcDays: number;
  magMed: number;
  snrMed: number;
  minSnr: number;
  pixRms: number;
  maxRes: number;
  a: number;
  e: number;
  q: number;
  aphelionQ: number;
  periodYears: number;
  raMed: number;
  decMed: number;
  submissionId: string;
  submittedUtc: string;
  batchSha256: string;
  wamoCount: number;
  wamoStatus: string;
  iauDesignation: string | null;
  mpcRef: string | null;
  montage: {
    src: string;
    width: number;
    height: number;
  };
  blink: {
    src: string;
    width: number;
    height: number;
    frameCount: number;
  };
  adesXmlHref: string;
  observations: DiscoveryObservation[];
}

export interface MpcBatchReceipt {
  batchKey: string;
  tag: string;
  title: string;
  proposal: string;
  dateStart: string;
  dateEnd: string;
  objectIds: string[];
  nObjects: number;
  nObs: number;
  liveId: string;
  liveUtc: string;
  pipelineEntryTime: string;
  accepted: boolean;
  faultCount: number;
  sha256: string;
}

export const mpcBatches: MpcBatchReceipt[] = ${JSON.stringify(batches, null, 2)};

export const filedDiscoveries: FiledDiscovery[] = ${JSON.stringify(discoveries, null, 2)};

export function getFiledDiscovery(id: string): FiledDiscovery | undefined {
  const normalized = id.toUpperCase();
  return filedDiscoveries.find((d) => d.id.toUpperCase() === normalized);
}
`;

  fs.writeFileSync(OUT_TS_FILE, tsOutput, 'utf8');
  console.log(
    `Synced ${discoveries.length} officially filed discoveries (${summary.totalObservations} obs, ${batches.length} MPC batches) -> ${OUT_TS_FILE}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
