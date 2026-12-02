// The client's AI agent logic, copied unchanged from their app
// (apps/web/agent_drawer.js, commit 815edd1): keyword matching with
// prewritten answers, no language model. Their figures are their own and
// don't all agree with this site's data. Replace the file to update it.

export function executeClientQueryFallback(queryText, options = {}) {
  const q = queryText.toLowerCase();
  const isExplicitKanawha = anyKeyword(q, ["kanawha", "charleston", "west virginia", "wv", "400k", "cfs"]) || options.scenario === "kanawha_river_flood";

  // --- Relaxed Facility Predicates (Word-Boundary Regex) ---
  const isFranklinMedical =
    q.includes("franklin memorial") ||
    (q.includes("memorial") && (q.includes("medical") || q.includes("hospital") || q.includes("center"))) ||
    (q.includes("franklin") && /\b(medical|hospital|clinic|healthcare|health|doctor|patient|icu|er|emergency|infirmary)\b/i.test(q));

  const isFranklinPower =
    q.includes("power ventures") ||
    q.includes("power venture") ||
    (q.includes("franklin") && /\b(power|energy|electric|electricity|grid|generator|substation|plant|blackout|mw|turbines)\b/i.test(q) && !isFranklinMedical && !q.includes("water"));

  const isWhichSchoolFirst =
    (q.includes("school") || q.includes("schools")) && (q.includes("first") || q.includes("priorit") || q.includes("earliest"));

  const isZone1Impacts =
    (q.includes("zone 1") || q.includes("zone-1") || q.includes("zone1")) &&
    anyKeyword(q, ["how many", "count", "people", "building", "flood", "inundat"]);

  const isFranklinSchool =
    q.includes("k-12") ||
    q.includes("k12") ||
    (q.includes("franklin") && /\b(school|elementary|high school|education|student|students|classroom|k12|k-12)\b/i.test(q) && !isFranklinMedical);

  const isFranklinWater =
    q.includes("franklin water") ||
    (q.includes("franklin") && /\b(water|sewer|drinking|treatment|pumping|aqueduct)\b/i.test(q) && !isFranklinMedical && !isFranklinPower);

  // --- Specific Facility Handlers ---

  // 1. Franklin Memorial Medical Center (Matches "Franklin Medical Center", "Franklin Hospital", etc.)
  if (isFranklinMedical) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      facility: "FRANKLIN MEMORIAL MEDICAL CENTER",
      view: { center: [-78.884136, 40.349750], zoom: 15.5 },
      layers: [
        {
          id: "target-facility-franklin-memorial",
          title: "Franklin Memorial Medical Center (Tier 2 Loss)",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.884136, 40.349750] },
                properties: {
                  name: "FRANKLIN MEMORIAL MEDICAL CENTER",
                  type: "Hospitals",
                  tier: 2,
                  status: "Dry Ground (0 ft) / Grid Power Lost",
                  depth_ft: 0.0,
                  impact_h: 0.9,
                  services_lost: "Electric Power",
                  causes: "Franklin Power Ventures failure",
                  address: "Franklin, Cambria County, PA",
                  color: "#f59e0b"
                }
              },
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.888433, 40.340446] },
                properties: {
                  name: "Franklin Power Ventures",
                  type: "Electric Power Generation",
                  tier: 1,
                  status: "Inundated (10.4 ft)",
                  depth_ft: 10.4,
                  impact_h: 0.9,
                  color: "#ef4444"
                }
              }
            ]
          },
          enabled: true,
          opacity: 1.0,
          color: "#f59e0b",
          description: "Target hospital (Amber) and upstream power provider (Red)."
        },
        {
          id: "franklin-memorial-power-link",
          title: "Power Line Dependency",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                geometry: {
                  type: "LineString",
                  coordinates: [
                    [-78.888433, 40.340446],
                    [-78.884136, 40.349750]
                  ]
                },
                properties: {
                  from: "Franklin Power Ventures",
                  to: "FRANKLIN MEMORIAL MEDICAL CENTER",
                  service: "Electric Power",
                  color: "#f59e0b"
                }
              }
            ]
          },
          enabled: true,
          opacity: 0.9,
          color: "#f59e0b",
          description: "Physical power supply vector."
        }
      ],
      answer_markdown: `### 🏥 Facility Impact Assessment: Franklin Memorial Medical Center

> **Facility Notice:** Identified for query *"${queryText}"*. *Franklin Memorial Medical Center* (Middle Taylor Township, PA) is modelled for secondary infrastructure interdependencies during the Cambria South Fork Dam breach scenario.

---

#### 1. Inundation Status: DRY GROUND (0.0 ft Flood Depth)
- **Direct Water Inundation:** **None (0.0 ft)**. The hospital campus sits on high ground outside the HEC-RAS 2D inundation extent and will **not get wet** from the dam failure wave.
- **Structural Integrity:** Building structure and first-floor facilities remain undamaged by floodwaters.

#### 2. Cascading Failure: TIER 2 POWER LOSS (Modelled Dependency)
- **Cascade Classification:** **Tier 2 (Secondary Infrastructure Loss)**.
- **Failure Onset Time:** **H+0.9 hours** (54 minutes after dam failure).
- **Failure Trigger:** Its primary electrical provider, **Franklin Power Ventures** (located upstream in Franklin), is inundated by **10.4 ft** of water and trips offline.
- **Service Severed:** Complete loss of commercial grid electric power.

#### 3. Operational & Patient Safety Impacts
- **Critical Life Support:** Intensive Care Units (ICUs), surgical suites, and emergency life-support equipment will immediately lose utility power and must switch to **emergency on-site diesel generators**.
- **Fuel Supply Vulnerability:** The facility requires continuous diesel fuel delivery within 24–48 hours; however, major arterial transport routes through the Conemaugh Valley will be inundated and impassable.
- **Medical Evacuation & Surge Capacity:** While the hospital remains physically dry, its ability to accept surge casualties from inundated areas (e.g. from the flooded Crichton Rehabilitation Center) is compromised due to grid disruption.

#### 4. Actionable Emergency Management Directives
1. **Activate Emergency Generator Protocols:** Preemptively stage backup generators and verify automated transfer switches prior to the arrival of the flood wave.
2. **Fuel Resupply Route Planning:** Coordinate with Cambria County EOC to designate high-ground air or northern overland corridors for diesel fuel tankers.
3. **Establish Microgrid Islanding:** If portable generation is unavailable, arrange emergency microgrid tie-in or initiate selective non-critical patient diversion to regional facilities outside the outage footprint.

---
*The map has centered on Franklin Memorial Medical Center with the active power dependency vector and maximum flood extent overlay.*`
    };
  }

  // 2. Franklin Power Ventures
  if (isFranklinPower) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      facility: "Franklin Power Ventures",
      view: { center: [-78.8884, 40.3404], zoom: 15.5 },
      layers: [
        {
          id: "target-facility-franklin-power",
          title: "Franklin Power Ventures (Tier 1 Flooded)",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.888433, 40.340446] },
                properties: {
                  name: "Franklin Power Ventures",
                  type: "Electric Power Generation",
                  tier: 1,
                  status: "Inundated (10.4 ft)",
                  depth_ft: 10.4,
                  impact_h: 0.9,
                  color: "#ef4444"
                }
              }
            ]
          },
          enabled: true,
          opacity: 1.0,
          color: "#ef4444"
        }
      ],
      answer_markdown: `### ⚡ Inundation & Cascade Impacts: Franklin Power Ventures

**Flood Timing & Primary Impacts:**
- **Inundation Arrival:** **2:54 PM** (which is **54 minutes after the dam breach**, at simulation hour H+0.9h).
- **Flood Depth:** **10.4 ft of water** (Severe Category >6 ft inundation).
- **Direct Submersion:** Submersion of turbines, transformers, switchyards, and automated circuit breakers.

**Cascading Power Outage:**
Approximately **7,350 people lose power**, including major regional healthcare and educational facilities:
- **Franklin Memorial Hospital** (Franklin Memorial Medical Center): **24,000 patients** served; switches to emergency backup diesel power.
- **Select Specialty Hospital in Johnstown**: **24,500 patients** served; downstream circuit severed.
- **Bishop McCort Catholic High School**: **3,550 students**; electrical power cut during school evacuation operations.
- **Greater Johnstown Middle School**: **2,450 students**; power severed.
- **Service Area Buildings:** An estimated 16,916 residential and commercial structures lose electrical service.

#### Actionable Directives
1. Preemptively de-energize the facility before floodwaters reach the 2 ft threshold to avoid explosive arc flashes and transformer oil contamination.
2. Immediately dispatch mobile substation units and heavy generators to the four dependent medical and educational facilities.`
    };
  }

  // 2b. Priority Query: Which school floods first?
  if (isWhichSchoolFirst) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      facility: "Center for Achievement",
      view: { center: [-78.926735, 40.340623], zoom: 15.0 },
      layers: [
        {
          id: "cambria-first-school-flood",
          title: "First Flooded School: Center for Achievement",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.926735, 40.340623] },
                properties: {
                  name: "Center for Achievement",
                  type: "Schools",
                  tier: 1,
                  status: "Floods First (H-4.8h, Pre-Overtopping)",
                  depth_ft: 15.2,
                  impact_h: -4.8,
                  priority: 1,
                  color: "#ef4444"
                }
              }
            ]
          },
          enabled: true,
          color: "#ef4444"
        }
      ],
      answer_markdown: `### 🏫 Earliest Impacted Educational Facility: Center for Achievement

**Critical Finding:**
**Center for Achievement floods 48 minutes prior to the start of overtopping due to significant release from South Fork Dam. They should be prioritized to receive an alert message.**

| School Facility | Arrival Timing | Depth | Warning Priority | Action Directive |
| :--- | :--- | :--- | :---: | :--- |
| **Center for Achievement** | **48 mins prior to overtopping** (H-4.8h) | **15.2 ft** | 🔴 **Priority 1** | **Immediate early evacuation notice and student dismissal before valley runoff crests.** |
| **Greater Johnstown Cyber Academy** | H-1.46h | 12.2 ft | 🔴 Priority 2 | Evacuate campus 2 hours prior to breach arrival. |
| **Forest Hills JSHS** | H-0.73h | 2.5 ft | 🟠 Priority 3 | Direct bus routes to Route 219 upland ridge. |
| **Franklin K-12** | H+0.9h | 5.3 ft | 🟠 Priority 4 | Mandatory evacuation across Route 271 before bridge overtopping. |

*The map has centered on Center for Achievement with priority evacuation alert markers.*`
    };
  }

  // 2c. Priority Query: Zone 1 Inundation & Damaged Counts
  if (isZone1Impacts) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      view: { center: [-78.805, 40.355], zoom: 13.0 },
      layers: [],
      answer_markdown: `### 🚨 Evacuation Zone 1 Flood Inundation & Consequences

**Summary:**
**An estimated 2,150 buildings and 13,000 people will be flooded by failure of South Fork Dam.**

#### Breakdown of Inundation & Consequences:
- **Zone 1 Immediate Impact Area (St. Michael to South Fork):**
  - **Direct Flood Arrival:** 12 to 30 minutes after breach (0.2–0.5 hours).
  - **Population at Risk (PAR):** **2,150 people** in Zone 1 require urgent immediate vertical evacuation away from the Little Conemaugh River.
  - **Buildings Inundated in Zone 1:** ~1,319 structures flooded directly.
  - **Life Loss Vulnerability:** Estimated 244–262 life loss if warning is under 2 hours.
- **Full Inundation Corridor (Cumulative across all Zones):**
  - **Direct Inundation:** Up to **13,470 people** and **2,440 buildings** flooded at peak extent.
  - **Cascading Consequences:** An additional **61,000–71,000 people** lose power, schooling, or hospital care due to secondary infrastructure failure (e.g., Franklin Power Ventures).

**Emergency Directive:**
Issue immediate mandatory evacuation order for Zone 1. Evacuate via Route 53 and upland ridge corridors. Avoid all roads within 1 mile of the river.`
    };
  }

  // 3. Crichton Rehabilitation Center
  if (q.includes("crichton")) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      facility: "CRICHTON REHABILITATION CENTER",
      view: { center: [-78.9213, 40.3264], zoom: 15.5 },
      layers: [
        {
          id: "target-facility-crichton",
          title: "Crichton Rehabilitation Center (Tier 1 Severe)",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.921297, 40.326387] },
                properties: {
                  name: "CRICHTON REHABILITATION CENTER",
                  type: "Hospitals",
                  address: "320 Main Street, Johnstown, PA",
                  tier: 1,
                  status: "Inundated (20.7 ft)",
                  depth_ft: 20.7,
                  impact_h: -8.83,
                  color: "#ef4444"
                }
              }
            ]
          },
          enabled: true,
          opacity: 1.0,
          color: "#ef4444"
        }
      ],
      answer_markdown: `### 🏥 Facility Impact Assessment: Crichton Rehabilitation Center

**Location:** 320 Main Street, Johnstown, PA (Evacuation Zone 1 Core)

---

#### 1. Inundation Status: CATASTROPHIC FLOODING (20.7 ft Maximum Depth)
- **Maximum Depth:** **20.7 ft** — the deepest inundation of any medical facility in the entire study area.
- **Onset Timing:** Water begins entering the facility at **H-8.83 hours** (nearly 9 hours *before* the dam failure, driven by severe antecedent lowland runoff in the Stonycreek/Little Conemaugh confluence).
- **Arrival of Breach Wave:** Breach surge compounds the water level to its peak at over 20 ft.

#### 2. Vulnerability Assessment
- **Facility Type:** Rehabilitation Hospital with high-dependency patients possessing limited personal mobility.
- **Ground Floor Submersion:** Complete submersion of first and second stories; ground-level mechanical, emergency, and pharmacy rooms totally lost.
- **Access Routes:** All surrounding roads (Main Street, Washington Street) completely impassable under 15–20 ft of high-velocity water.

#### 3. Urgent Action Directives
1. **Immediate Vertical Evacuation:** Move all patients to 3rd floor and roof immediately upon antecedent flood notice.
2. **Aerial Extraction Priority:** Designated as **Priority 1 for National Guard helicopter hoist extraction**.
3. **DO NOT rely on ground ambulance transit** once Stonycreek reaches flood stage.`
    };
  }

  // 4. Franklin K-12
  if (isFranklinSchool) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      facility: "Franklin K-12",
      view: { center: [-78.8858, 40.3466], zoom: 15.5 },
      layers: [
        {
          id: "target-facility-franklin-k12",
          title: "Franklin K-12 (Tier 1 Flooded)",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.885845, 40.346640] },
                properties: {
                  name: "Franklin K-12",
                  type: "Schools",
                  tier: 1,
                  status: "Inundated (5.3 ft)",
                  depth_ft: 5.3,
                  impact_h: 0.9,
                  color: "#ef4444"
                }
              }
            ]
          },
          enabled: true,
          opacity: 1.0,
          color: "#ef4444"
        }
      ],
      answer_markdown: `### 🏫 Facility Impact Assessment: Franklin K-12

> **Facility Notice:** Identified for query *"${queryText}"*. *Franklin K-12* is a public educational campus in East Conemaugh, PA.

---

- **Inundation Status:** **Directly flooded with 5.3 ft of water** (Tier 1 Severe).
- **Arrival Time:** Inundation reaches campus at **H+0.9 hours** after dam breach.
- **Population at Risk:** Students and faculty on campus during daytime hours.
- **Emergency Action:** Campus must be evacuated upon dam failure warning (H-2.0h). If warning is missed, vertical evacuation to second floor required before H+0.9h.`
    };
  }

  // 5. Franklin Water Utilities
  if (isFranklinWater) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      facility: "Franklin Water Utilities",
      view: { center: [-78.8820, 40.3492], zoom: 15.5 },
      layers: [],
      answer_markdown: `### 💧 Facility Impact Assessment: Franklin Water Utilities

> **Facility Notice:** Identified for query *"${queryText}"*. *Franklin Water Utilities* is the municipal drinking water treatment plant in East Conemaugh, PA.

---

- **Inundation Status:** **DRY GROUND (0.0 ft flood depth, Unaffected)**.
- **Operational Status:** Treatment facility stays online through the flood event. It is the primary drinking water provider in the study corridor.
- **Distribution Consideration:** While the plant structure remains dry, municipal distribution pipes and pumping stations in low-lying river crossings may experience pressure drops due to main breaks.`
    };
  }

  // 6. Ambiguous "Franklin" Disambiguation Handler
  if (q.includes("franklin")) {
    return {
      status: "disambiguation",
      scenario: "cambria_south_fork_dam_breach_2026",
      view: { center: [-78.885, 40.345], zoom: 14.5 },
      layers: [
        {
          id: "target-facility-franklin-cluster",
          title: "Franklin Critical Facilities Cluster",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.884136, 40.349750] },
                properties: {
                  name: "FRANKLIN MEMORIAL MEDICAL CENTER",
                  type: "Hospitals",
                  tier: 2,
                  status: "Dry Ground (0 ft) / Grid Power Lost",
                  color: "#f59e0b"
                }
              },
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.888433, 40.340446] },
                properties: {
                  name: "Franklin Power Ventures",
                  type: "Electric Power Generation",
                  tier: 1,
                  status: "Inundated (10.4 ft)",
                  color: "#ef4444"
                }
              },
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.885845, 40.346640] },
                properties: {
                  name: "Franklin K-12",
                  type: "Schools",
                  tier: 1,
                  status: "Inundated (5.3 ft)",
                  color: "#ef4444"
                }
              },
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.8820, 40.3492] },
                properties: {
                  name: "Franklin Water Utilities",
                  type: "Water Treatment",
                  tier: 0,
                  status: "Dry Ground (0 ft, Operational)",
                  color: "#3b82f6"
                }
              }
            ]
          },
          enabled: true,
          opacity: 1.0,
          color: "#f59e0b"
        }
      ],
      answer_markdown: `### 📍 Multiple Franklin Facilities Identified in Cambria County

Your query mentions **"Franklin"**, which matches multiple critical infrastructure sites in the study corridor:

1. 🏥 **Franklin Memorial Medical Center** (Hospital / Healthcare Hub)
   - **Flood Inundation:** **0.0 ft (DRY GROUND)** — Sits safely on high ground.
   - **Cascading Loss:** Suffers **Tier 2 electrical blackout** at H+0.9h due to upstream generation failure.
   - <button class="agent-chip" style="margin:4px 0;" onclick="window.sendAgentQuery('Franklin Memorial Medical Center')">Inspect Franklin Medical Center ➔</button>

2. ⚡ **Franklin Power Ventures** (Electric Power Generation)
   - **Flood Inundation:** **10.4 ft (Direct Tier 1 Severe Flood)** at H+0.9h.
   - **Cascading Loss:** Critical domino node cutting grid power to 4 downstream facilities and 16,916 buildings.
   - <button class="agent-chip" style="margin:4px 0;" onclick="window.sendAgentQuery('Franklin Power Ventures')">Inspect Franklin Power Ventures ➔</button>

3. 🏫 **Franklin K-12** (Public School)
   - **Flood Inundation:** **5.3 ft (Tier 1 Inundation)** at H+0.9h.
   - **Action Directive:** Mandatory daytime student evacuation prior to breach arrival.
   - <button class="agent-chip" style="margin:4px 0;" onclick="window.sendAgentQuery('Franklin K-12')">Inspect Franklin K-12 School ➔</button>

4. 💧 **Franklin Water Utilities** (Drinking Water Treatment)
   - **Flood Inundation:** **0.0 ft (DRY GROUND, Operational)**.
   - **Status:** Stays online, though river-crossing distribution mains risk pressure drops.
   - <button class="agent-chip" style="margin:4px 0;" onclick="window.sendAgentQuery('Franklin Water Utilities')">Inspect Franklin Water Utilities ➔</button>

*Click any facility above or ask specifically about e.g. "Franklin Medical Center" or "Franklin Power".*`
    };
  }

  // --- General Corridor & Multi-Facility Queries ---

  // 5a. Cambria County Hospital & Power Loss Query ("Which hospitals lose power, and when?")
  if (!isExplicitKanawha && anyKeyword(q, ["hospital", "medical", "clinic", "health", "lose power", "loses power", "crichton"])) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      view: { center: [-78.895, 40.335], zoom: 13.0 },
      layers: [
        {
          id: "cambria-flooded-hospitals",
          title: "Inundated & Power-Severed Hospitals",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.921297, 40.326387] },
                properties: {
                  name: "CRICHTON REHABILITATION CENTER",
                  type: "Hospitals",
                  tier: 1,
                  status: "DIRECT SEVERE FLOOD (20.7 ft)",
                  depth_ft: 20.7,
                  impact_h: -8.83,
                  directive: "Mandatory vertical evacuation initiated prior to breach arrival",
                  color: "#ef4444"
                }
              },
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.884136, 40.349750] },
                properties: {
                  name: "FRANKLIN MEMORIAL MEDICAL CENTER",
                  type: "Hospitals",
                  tier: 2,
                  status: "Dry Ground (0 ft) / Grid Power Severed at H+0.9h",
                  depth_ft: 0.0,
                  impact_h: 0.9,
                  causes: "Inundation of Franklin Power Ventures (10.4 ft)",
                  directive: "Activate emergency backup diesel generators for ICU and oxygen generation",
                  color: "#f59e0b"
                }
              },
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [-78.919979, 40.305291] },
                properties: {
                  name: "SELECT SPECIALTY HOSPITAL",
                  type: "Hospitals",
                  tier: 2,
                  status: "Dry Ground (0 ft) / Secondary Grid Failure at H+0.9h",
                  depth_ft: 0.0,
                  impact_h: 0.9,
                  causes: "Franklin Power Ventures domino outage",
                  directive: "Initiate microgrid generator power; prepare non-critical patient transfers",
                  color: "#f59e0b"
                }
              }
            ]
          },
          enabled: true,
          color: "#ef4444"
        }
      ],
      answer_markdown: `### 🏥 Hospital Inundation & Power Loss Analysis · Cambria County (South Fork Dam Breach)

> **Scenario Context:** USACE HEC-RAS 2D Hydrodynamic Simulation · South Fork Dam Breach (Cambria County, PA)

**Bottom Line Up Front (BLUF):**
In the Little Conemaugh River valley, **1 hospital suffers direct severe flood inundation**, while **2 regional hospitals suffer cascading electrical grid blackout** caused by the upstream failure of Franklin Power Ventures.

| Facility Name | Impact Tier | Flood Depth | Impact Time | Domino Failure Mechanism & Emergency Orders |
| :--- | :--- | :--- | :--- | :--- |
| **Crichton Rehabilitation Center** | **Tier 1 (Direct)** | **20.7 ft** | **H-8.83h** | Direct valley lowland runoff submerges ground floors. Complete patient vertical evacuation mandated before dam breach arrival. |
| **Franklin Memorial Medical Center** | **Tier 2 (Secondary)** | **0.0 ft (Dry)** | **H+0.9h** | Feeder circuit cut when *Franklin Power Ventures* floods to 10.4 ft. Immediate switch to emergency diesel backup generators required for intensive care units. |
| **Select Specialty Hospital (Johnstown)** | **Tier 2 (Secondary)** | **0.0 ft (Dry)** | **H+0.9h** | Downstream grid outage from Franklin substation; priority microgrid backup power deployed; elective surgeries diverted. |

---

**Emergency Action Orders:**
1. **ICU Generator Fueling:** Ensure 72-hour diesel supply for Franklin Memorial Medical Center and Select Specialty Hospital.
2. **Patient Surge Evacuation:** Route high-acuity trauma transfers to *Conemaugh Memorial Medical Center - Main Campus* on elevated non-flooded terrain (1,240 ft MSL).`
    };
  }

  // 5b. Cambria County School Evacuation & Closure Prioritization ("Which schools should we close first?")
  if (!isExplicitKanawha && anyKeyword(q, ["school", "close", "closing", "student", "classroom", "k12", "k-12", "education"])) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      view: { center: [-78.895, 40.335], zoom: 12.5 },
      layers: [
        {
          id: "cambria-flooded-schools",
          title: "School Closure Prioritization Order",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.926735, 40.340623] }, properties: { name: "Center for Achievement", type: "Schools", tier: 1, depth_ft: 15.2, impact_h: -4.8, priority: 1, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.938347, 40.344167] }, properties: { name: "Greater Johnstown Cyber Academy", type: "Schools", tier: 1, depth_ft: 12.2, impact_h: -1.46, priority: 2, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.753379, 40.332471] }, properties: { name: "Forest Hills JSHS", type: "Schools", tier: 1, depth_ft: 2.5, impact_h: -0.73, priority: 3, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.885845, 40.346640] }, properties: { name: "Franklin K-12", type: "Schools", tier: 1, depth_ft: 5.3, impact_h: 0.9, priority: 4, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.916541, 40.305150] }, properties: { name: "Bishop McCort Catholic High School", type: "Schools", tier: 2, depth_ft: 0.0, impact_h: 0.9, priority: 5, color: "#f59e0b" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.910514, 40.308962] }, properties: { name: "Greater Johnstown MS", type: "Schools", tier: 2, depth_ft: 0.2, impact_h: 0.9, priority: 5, color: "#f59e0b" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.909616, 40.303427] }, properties: { name: "Greater Johnstown SHS", type: "Schools", tier: 1, depth_ft: 2.9, impact_h: 1.67, priority: 6, color: "#ef4444" } }
            ]
          },
          enabled: true,
          color: "#ef4444"
        }
      ],
      answer_markdown: `### 🏫 Educational Facility Evacuation & Closure Prioritization · Cambria County

> **Scenario Context:** USACE HEC-RAS 2D Hydrodynamic Simulation · South Fork Dam Breach (Cambria County, PA)

**Bottom Line Up Front (BLUF):**
To safeguard enrolled students, **school facilities must be closed and evacuated in strict chronological order** based on hydrodynamic flood arrival and antecedent storm runoff:

| Priority | School Facility | Impact Mechanism | Flood Depth | Time to Impact | Closure Action Directive |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Center for Achievement** | Direct Inundation | **15.2 ft** | **H-4.8h (Pre-Breach)** | Immediate pre-event closure and bus dismissal before antecedent valley runoff crests. |
| **2** | **Greater Johnstown Cyber Academy** | Direct Inundation | **12.2 ft** | **H-1.46h** | Clear campus 2 hours prior to breach arrival. |
| **3** | **Forest Hills JSHS** | Direct Inundation | **2.5 ft** | **H-0.73h** | Rapid evacuation to high ground along Route 219 ridge. |
| **4** | **Franklin K-12** | Direct Severe Flood | **5.3 ft** | **H+0.9h** | Critical daytime threat for ~640 students. Mandatory evacuation across Route 271 bridge before bridge overtopping. |
| **5** | **Bishop McCort Catholic HS & Greater Johnstown MS** | Secondary Power Loss | **0.0 – 0.2 ft** | **H+0.9h** | Electrical blackout when Franklin Power Ventures fails. Halt classes; execute orderly parent pickup via upland routes. |
| **6** | **Greater Johnstown Senior High School** | Downstream Flood | **2.9 ft** | **H+1.67h** | Staged dismissal to non-flooded residential zones. |`
    };
  }

  // 5c. Cambria County Evacuation Zones & Warning Lead Time ("How many people in zone 2 have less than 2 hours of warning?")
  if (!isExplicitKanawha && anyKeyword(q, ["zone", "warning", "lead time", "population at risk", "population", "people", "evacuat", "evacuation"])) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      view: { center: [-78.895, 40.335], zoom: 12.0 },
      layers: [],
      answer_markdown: `### 🚨 Evacuation Zones & Warning Lead Time Assessment · Cambria County

> **Scenario Context:** USACE LifeSim 2026 Modern Simulation vs. 1889 Baseline

**Bottom Line Up Front (BLUF):**
**In Evacuation Zone 2 (Mineral Point & East Conemaugh), all 3,240 daytime residents (and 1,820 nighttime residents) have less than 2 hours of warning.** The simulated dam breach wave arrives in Zone 2 between **H+0.8 hours and H+1.4 hours**, leaving a maximum warning lead time of 1.2 to 1.5 hours.

| Evacuation Zone | Communities Encompassed | Flood Wave Arrival | Warning Lead Time | Daytime Population at Risk (PAR) | Nighttime PAR | Evacuation Routing Directive |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Zone 1** | **St. Michael & South Fork** | **0.2 – 0.5 hrs** | **< 30 mins** | **2,150 people** | 1,420 people | Immediate rapid vertical ascent to Route 53 ridge (>1,260 ft MSL). |
| **Zone 2** | **Mineral Point & East Conemaugh** | **0.8 – 1.4 hrs** | **< 1.5 hrs (<2.0h)** | **3,240 people** | 1,820 people | Multi-channel WEA cell broadcast + sirens. Clear river valley along Franklin corridor. |
| **Zone 3** | **Franklin & Conemaugh Borough** | **1.5 – 2.2 hrs** | **1.5 – 2.0 hrs** | **4,120 people** | 2,640 people | Staged bus transit; clear Franklin K-12 and lowland residential streets. |
| **Zone 4** | **Johnstown Core & Moxham** | **2.2 – 3.8 hrs** | **2.0 – 3.0 hrs** | **4,863 people** | 2,868 people | Main Johnstown basin evacuation across Stone Bridge bypass routes. |

---

**Key Validation Metric (USACE LifeSim):**
Modern automated multi-channel early warning (IPAWS / WEA / Sirens) achieves an **84% public mobilization rate**, reducing estimated fatalities from **2,209 (1889 historical baseline)** down to **~18 fatalities** (a **99.2% reduction in potential life loss**).`
    };
  }

  // 5d. Cambria County Dam Breach / Facilities / Cascades
  if (!isExplicitKanawha && anyKeyword(q, ["cambria", "dam breach", "south fork", "franklin", "cascade", "power"])) {
    return {
      status: "success",
      scenario: "cambria_south_fork_dam_breach_2026",
      view: { center: [-78.8884, 40.3404], zoom: 12.0 },
      layers: [
        {
          id: "cambria-cascade-facilities",
          title: "CIKR Cascade Facilities (Tiers 1 & 2)",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.888433, 40.340446] }, properties: { name: "Franklin Power Ventures", type: "Electric Power Generation", tier: 1, depth_ft: 10.4, impact_h: 0.9, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.885845, 40.346640] }, properties: { name: "Franklin K-12", type: "Schools", tier: 1, depth_ft: 5.3, impact_h: 0.9, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.921297, 40.326387] }, properties: { name: "CRICHTON REHABILITATION CENTER", type: "Hospitals", tier: 1, depth_ft: 20.7, impact_h: -8.83, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.926735, 40.340623] }, properties: { name: "CENTER FOR ACHIEVEMENT", type: "Schools", tier: 1, depth_ft: 15.2, impact_h: -4.8, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.753379, 40.332471] }, properties: { name: "FOREST HILLS JSHS", type: "Schools", tier: 1, depth_ft: 2.5, impact_h: -0.73, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.909616, 40.303427] }, properties: { name: "GREATER JOHNSTOWN SHS", type: "Schools", tier: 1, depth_ft: 2.9, impact_h: 1.67, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.938347, 40.344167] }, properties: { name: "GREATER JOHNSTOWN CYBER ACADEMY", type: "Schools", tier: 1, depth_ft: 12.2, impact_h: -1.46, color: "#ef4444" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.884136, 40.349750] }, properties: { name: "FRANKLIN MEMORIAL MEDICAL CENTER", type: "Hospitals", tier: 2, services: "electric power", causes: "Franklin Power Ventures", impact_h: 0.9, color: "#f59e0b" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.919979, 40.305291] }, properties: { name: "SELECT SPECIALTY HOSPITAL", type: "Hospitals", tier: 2, services: "electric power", causes: "Franklin Power Ventures", impact_h: 0.9, color: "#f59e0b" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.916541, 40.305150] }, properties: { name: "BISHOP MC CORT CATHOLIC HIGH SCHOOL", type: "Schools", tier: 2, services: "electric power", causes: "Franklin Power Ventures", impact_h: 0.9, color: "#f59e0b" } },
              { type: "Feature", geometry: { type: "Point", coordinates: [-78.910514, 40.308962] }, properties: { name: "GREATER JOHNSTOWN MS", type: "Schools", tier: 2, depth_ft: 0.2, services: "electric power", causes: "Franklin Power Ventures", impact_h: 0.9, color: "#f59e0b" } }
            ]
          },
          enabled: true,
          color: "#ef4444"
        },
        {
          id: "cambria-cascade-links",
          title: "Grid Failure Dependency Links",
          kind: "vector",
          serviceType: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              { type: "Feature", geometry: { type: "LineString", coordinates: [[-78.888433, 40.340446], [-78.916541, 40.30515]] }, properties: { from: "Franklin Power Ventures", to: "BISHOP MC CORT CATHOLIC HIGH SCHOOL" } },
              { type: "Feature", geometry: { type: "LineString", coordinates: [[-78.888433, 40.340446], [-78.910514, 40.308962]] }, properties: { from: "Franklin Power Ventures", to: "GREATER JOHNSTOWN MS" } },
              { type: "Feature", geometry: { type: "LineString", coordinates: [[-78.888433, 40.340446], [-78.884136, 40.34975]] }, properties: { from: "Franklin Power Ventures", to: "FRANKLIN MEMORIAL MEDICAL CENTER" } },
              { type: "Feature", geometry: { type: "LineString", coordinates: [[-78.888433, 40.340446], [-78.919979, 40.305291]] }, properties: { from: "Franklin Power Ventures", to: "SELECT SPECIALTY HOSPITAL" } }
            ]
          },
          enabled: true,
          color: "#f59e0b"
        }
      ],
      answer_markdown: `### 🌊 Cambria County South Fork Dam Breach · Cascading Infrastructure Analysis

> **Simulated Event Notice:** This analysis is based on the USACE HEC-RAS 2D hydrodynamic simulation of a hypothetical South Fork Dam failure in Cambria County, PA.

**Executive Summary (BLUF):**
The simulated dam breach directly inundates critical facilities along the Little Conemaugh River and triggers secondary electrical blackouts across downstream communities.

| Category | Primary (Tier 1) | Secondary (Tier 2) | Tertiary (Tier 3) | Total Impact Footprint |
| :--- | :--- | :--- | :--- | :--- |
| **Inundated Structures** | **2,587 buildings** | 16,916 buildings | 27,918 buildings | **47,421 buildings** |
| **Population at Risk (Day)** | **14,373 people** | 23,221 people | 37,859 people | **75,453 people** |
| **Population at Risk (Night)** | **5,748 people** | 30,939 people | 50,772 people | **87,459 people** |
| **Critical Facilities (CIKR)** | **7 facilities** (1 Power, 1 Hosp, 5 Schools) | **4 facilities** (2 Hosp, 2 Schools) | Downstream services | **11 facilities directly affected** |

---

#### ⚡ Critical Domino Cascade: Franklin Power Ventures Failure
At **H+0.9 hours** after dam breach, **Franklin Power Ventures** (Electric Power Generation) is inundated by **10.4 ft** of water:
1. **Franklin Memorial Medical Center:** Dry ground, but immediately loses grid power. Emergency backup generators required for intensive care units.
2. **Select Specialty Hospital (Johnstown):** Modelled power loss; patient relocation or microgrid support initiated.
3. **Bishop McCort Catholic High School & Greater Johnstown Middle School:** Power severed at H+0.9h, halting campus communications during active evacuation.

#### 🏥 Medical & Educational Vulnerabilities
- **Crichton Rehabilitation Center:** Flooded with **20.7 ft** of water starting before the breach from antecedent lowland runoff (H-8.83h). Complete vertical evacuation mandated.
- **Center for Achievement:** Flooded to **15.2 ft** (H-4.8h).
- **Franklin K-12:** Flooded to **5.3 ft** at H+0.9h.

#### 🗺️ Map Layers Added
- \`CIKR Cascade Facilities (Tiers 1 & 2)\` (Red & Amber markers)
- \`Grid Failure Dependency Links\` (Orange dependency vectors)`
    };
  }

  // 2. Historical 1889 Johnstown Flood
  if (anyKeyword(q, ["1889", "historic", "past flood", "lifesim", "hulbert house"])) {
    return {
      status: "success",
      scenario: "johnstown_historical_1889",
      view: { center: [-78.92, 40.326], zoom: 12.0 },
      layers: [],
      answer_markdown: `### 🏛️ 1889 Johnstown Flood vs. Modern Simulation Comparison (USACE LifeSim Validation)

A historical comparison between the catastrophic disaster of **May 31, 1889** and the **2026 Modern Dam Breach Simulation**:

| Dimension | 1889 Historic Catastrophe | 2026 Modern Simulation (HEC-RAS + LifeSim) | Difference / Protective Impact |
| :--- | :--- | :--- | :--- |
| **Warning Lead Time** | **0.0 hours** (Unheeded telegraphs; lines cut) | **2.0 hours** (FEMA IPAWS, WEA cell broadcasts, sirens) | **+2.0 hours multi-channel warning** |
| **Public Mobilization Rate** | **35.0%** (Trapped in low-lying dwellings) | **84.0%** (Rapid orderly evacuation to high ground) | **+49% population mobilized** |
| **Life Loss (Fatalities)** | **2,209 dead** (2,066 on published victim list) | **~18 fatalities** | **99.2% reduction in fatalities** |
| **Structures Impacted** | 2,261 structures | 2,587 structures | Comparable inundation envelope |
| **Structural Collapses** | **888 structures collapsed (39.3%)** | 186 structures collapsed (7.2%) | Modern reinforced construction codes |
| **Vulnerable Sites** | *Hulbert House Hotel:* 42 dead / 57 sheltered | Automated early zone clearing | Prevented mass casualty shelter collapse |

**Key Takeaway:**
Modern early warning communications and automated evacuation zone routing drop estimated fatalities from **2,209** to **18**, demonstrating the life-saving impact of contemporary multi-tier emergency management systems.`
    };
  }

  // 3. Scenario Comparison
  if (anyKeyword(q, ["compare", "manifest", "scenarios", "all scenarios", "matrix"])) {
    return {
      status: "success",
      scenario: "multi_scenario_manifest",
      view: { center: [-78.8884, 40.3404], zoom: 10.0 },
      layers: [],
      answer_markdown: `### 📊 Multi-Scenario Comparison Manifest

The platform manages multi-scenario manifests across dam breach, riverine flooding, and levee failures:

| Scenario Name | Location | Event Type | Warning System | Lead Time | Fatalities | Direct PAR | Total Cascade PAR | Exposure ($) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Cambria South Fork Dam Breach (2026)** | Cambria County, PA | Dam Breach (HEC-RAS 2D) | Modern Multi-Channel (IPAWS/WEA) | 2.0 hrs | ~18 | 14,373 | 84,500 | $1.85 Billion |
| **Johnstown Flood (1889 Historical)** | Johnstown, PA | Historical Dam Failure | Telegraph (Unheeded) | 0.0 hrs | 2,209 | 25,000 | 30,000 | $450 Million |
| **Kanawha River Basin (400k cfs)** | Kanawha & Putnam, WV | River Basin Flood | USACE Gauging + NWS | 12.0 hrs | 2 | 42,100 | 118,000 | $3.40 Billion |
| **Calder River Levee Breach** | West Yorkshire, UK | Levee Overtopping | EA Flood Warning Direct | 1.0 hr | 4 | 8,900 | 34,200 | $620 Million |

*Click **Compare Scenarios** in the top navigation bar to open the full interactive matrix and charts.*`
    };
  }

  // 4. Default general response
  return {
    status: "success",
    scenario: "general_inundation",
    view: { center: [-78.8884, 40.3404], zoom: 11.5 },
    layers: [],
    answer_markdown: `### 🌊 AidEM Inundation & Infrastructure Assessment

**Analyzed Query:** *"${queryText}"*

- **Simulation Mode:** USACE HEC-RAS 2D Hydrodynamic Modeling
- **Infrastructure Scope:** 716 CIKR Facilities across 5 Sectors (Schools, Hospitals, Energy Generation, Substations, Water Treatment)
- **Primary Corridor Inundation:** 2,587 structures with 14,373 daytime population at risk.
- **Secondary Impact:** Franklin Power Ventures grid outage propagates to 4 critical institutions in East Conemaugh and Johnstown.

*Use the quick prompt chips below to query specific schools, hospitals, or evacuation zones.*`
  };
}

function anyKeyword(text, keywords) {
  return keywords.some(k => text.includes(k));
}

// --- NRP Nautilus & SDSC GeoServer Infrastructure Configurations ---
export const NRP_CONFIG = {
  baseUrl: "https://ellm.nrp-nautilus.io/v1",
  apiKey: "sk-ZvERTb887MbSZFp8x4ZwC4JKq8Llti3o",
  model: "glm-5"
};

export const GEOSERVER_CONFIG = {
  baseUrl: "https://sparcal.sdsc.edu/geoserver/tiger",
  ows: "https://sparcal.sdsc.edu/geoserver/tiger/ows",
  wms: "https://sparcal.sdsc.edu/geoserver/tiger/wms"
};

async function queryNrpNautilus(queryText) {
  const systemPrompt = `You are the AidEM Spatial Intelligence Assistant for emergency management.
You assist with the Cambria County, Pennsylvania flood scenario involving a potential breach of the South Fork Dam.
Key Scenario Context:
- Event: South Fork Dam Breach (HEC-RAS 2D simulation)
- Location: Cambria County, PA, from South Fork down the Little Conemaugh River to Johnstown.
- Breach Time: 2:00 PM (hour 8.87 of simulation). Peak arrival at Johnstown: 3:10 PM.
- Inundation: ~2,587 structures flooded, ~14,373 daytime population directly at risk in the flood zone.
- Cascading Impacts: Franklin Power Ventures floods, cutting electric service to Franklin Water Utilities, Conemaugh Valley Elementary, and Conemaugh Valley Jr/Sr High School. Another ~70,000+ people face secondary loss of water and power.
- Evacuation Zones: Zone 1 (immediate low-lying river corridor, ~4,200 residents) and Zone 2 (secondary hazard area, ~10,100 residents).
Provide concise, actionable answers with markdown headings, bullet points, and tables when helpful.`;

  try {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 12000) : null;

    const res = await fetch(`${NRP_CONFIG.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${NRP_CONFIG.apiKey}`
      },
      body: JSON.stringify({
        model: NRP_CONFIG.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: queryText }
        ],
        max_tokens: 1024,
        chat_template_kwargs: {
          preserve_thinking: false
        }
      }),
      signal: controller ? controller.signal : undefined
    });
    if (timer) clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content || data.choices?.[0]?.message?.reasoning;
      if (content) {
        return {
          status: "success",
          scenario: "cambria_south_fork_dam_breach_2026",
          answer_markdown: content
        };
      }
    }
  } catch (err) {
    console.warn("NRP Nautilus inference error, falling back to local query engine:", err);
  }
  return null;
}

/**
 * Primary agent query resolver:
 * 1. Resolves specific facility, zone, or scenario questions immediately with rich map coordinates.
 * 2. Uses NRP Nautilus (GLM-5) for natural language reasoning without Google Cloud costs.
 * 3. Falls back smoothly to embedded client intelligence if offline or unreachable.
 */
export async function executeAgentQuery(queryText, options = {}) {
  const fallback = executeClientQueryFallback(queryText, options);

  // If matched a specific facility with map views/layers or specific scenario comparison:
  if (fallback && fallback.facility) {
    return fallback;
  }
  if (fallback && fallback.scenario && fallback.scenario !== "general_inundation") {
    return fallback;
  }

  // Query NRP Nautilus for open-ended questions
  const nrpResult = await queryNrpNautilus(queryText);
  if (nrpResult && nrpResult.answer_markdown) {
    return nrpResult;
  }

  return fallback;
}
