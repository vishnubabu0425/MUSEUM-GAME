# Phase 1 – Game Concept and Planning

## 1. Game Title
**MUSEUM GAME**

---

## 2. Genre Definition: Simulation
**MUSEUM GAME** is a **2D Management Simulation (Tycoon/Operations Sim)** game.

In the Simulation genre, gameplay focuses on modeling a real-world system with interconnected rules rather than action or reflex challenges:
- **Systemic Gameplay:** Exhibits, facilities, staff, budget, and visitor AI all interact continuously.
- **Strategic Decision-Making:** Players choose what to build, where to place it, whom to hire, and how to price tickets to keep the system balanced.
- **Emergent Behavior:** Visitors move independently based on their needs, interests, crowding, and line of sight, creating organic bottlenecks, buzz, or dissatisfaction.
- **Feedback Loops:** Clear visual indicators (mood bubbles, dirt icons, queue bars, heat/crowd cues, live rating meter) let players diagnose problems and iterate on their layout.
- **Progression & Replayability:** Succeeding unlocks larger halls, richer collections, and higher-expectation audiences.

---

## 3. Core Mechanic: Museum Manager
The player acts as the **Museum Manager**, viewing the museum from a **2D top-down perspective** and managing four core pillars in real time (with pause/speed controls):

1. **Curate & Place Exhibits**
   - Spend budget to buy and arrange exhibits across categories (e.g., *History*, *Art*, *Natural History*, *Science*).
   - Placement affects foot traffic, sightlines, and **theme synergy** (matching exhibits placed near each other grant an extra satisfaction bonus).
   - Exhibits gradually wear down or get dusty and require upkeep.

2. **Build Visitor Amenities**
   - Place functional rooms/props: **Benches** (rest), **Restrooms** (comfort), **Trash Bins** (reduce litter), **Info Kiosks/Signage** (wayfinding), and **Cafe/Gift Shop** (comfort + bonus income).
   - Ticket booth pricing balances revenue against perceived value.

3. **Hire & Manage Staff**
   - **Janitor:** Cleans spills/litter and maintains exhibit condition.
   - **Docent / Guide:** Gives short talks near exhibits to boost visitor excitement and education.
   - **Security Guard:** Manages crowded areas and deters rule-breaking or exhibit damage.

4. **Respond to Live Events & Flow**
   - Watch visitor thought bubbles and museum alerts to fix issues quickly (long queues, dirty floors, tired guests, empty wings, rush hours, or VIP visits).
   - Reallocate space or reposition exhibits on the fly to smooth out traffic bottlenecks.

### Core Gameplay Loop
```
Plan & Build → Open Doors → Observe Visitors → Fix Issues & Upgrade → End-of-Day Review → Next Level
```

---

## 4. Core Objective: Maximizing Visitor Satisfaction
The primary objective is to **achieve and maintain the highest possible Visitor Satisfaction Score (0–100% / 1–5 Stars)** while keeping the museum financially solvent.

### Satisfaction Factors
Each visitor tracks an individual satisfaction rating calculated from five weighted factors:

| Factor | Default Weight | What Raises It | What Lowers It |
| :--- | :---: | :--- | :--- |
| **Exhibit Appeal & Variety** | 30% | High-quality exhibits, theme synergy, variety matching guest interests | Repetitive exhibits, low-appeal items, closed/broken displays |
| **Cleanliness & Condition** | 20% | Clean floors, well-maintained exhibits, nearby trash bins | Litter, spills, dusty or damaged displays |
| **Comfort & Amenities** | 20% | Available benches, restrooms, cafe/gift shop access | Tired/hungry guests with nowhere to rest |
| **Crowd Flow & Wait Times** | 15% | Wide walkways, clear signage, short ticket/restroom queues | Bottlenecks, blocked paths, overcrowded rooms |
| **Value & Guidance** | 15% | Fair ticket price for museum quality, active Docent talks | Overpriced tickets, wandering confused without info |

### Win / Lose Conditions
- **Win:** Reach the level's target **Average Satisfaction %**, serve the minimum **Visitor Count**, and finish with a **non-negative balance** before closing time (or complete all level goals).
- **Lose:** Go bankrupt (cash drops below threshold with no recovery) **or** finish the shift with satisfaction well below the minimum rating required to stay open.
- **Scoring:** Final star rating (1–5 stars) based on average satisfaction, peak crowd handled, cleanliness streak, and remaining profit.

---

## 5. Playable Level Plan (2 Levels)

### Level 1: "The Local Wing" *(Onboarding & Fundamentals)*
- **Theme:** A cozy neighborhood community gallery reopening for its first big day.
- **Map Layout:** Single rectangular main hall with 1 entrance/ticket booth, 1 utility corner, and generous open floor space to prevent early frustration.
- **Starting Resources:** Moderate starting budget, 2 pre-placed starter exhibits, 1 trash bin.
- **Available Content:**
  - *Exhibits:* Fossil Display, Local Pottery, Classic Painting, Geology Showcase (4 items).
  - *Amenities:* Bench, Trash Bin, Restroom, Ticket Price slider.
  - *Staff:* Janitor.
- **Visitor Types:**
  - *Casual Tourists* (balanced expectations)
  - *Families* (appreciate benches and restrooms)
- **Scripted Event:** A small midday **School Group** arrives (teaches players how to handle a mini rush and litter spike).
- **Win Objectives:**
  - Achieve **≥ 75% average visitor satisfaction**.
  - Host at least **15 visitors** before closing time.
  - End the day with **≥ \$0 balance**.
- **Design Purpose:** Teach placing exhibits, adding basic amenities, monitoring mood bubbles, and hiring a janitor in a low-stress environment.

---

### Level 2: "The Grand Exhibition Hall" *(Full Management Challenge)*
- **Theme:** A bustling city museum hosting a flagship multi-wing exhibition.
- **Map Layout:** Central atrium connected to **3 themed wings** (*Ancient History*, *Science & Space*, *Modern Art*) through narrower doorways that create natural traffic choke points if poorly planned.
- **Starting Resources:** Higher starting budget, partially furnished atrium, higher daily upkeep costs.
- **Available Content:**
  - *Exhibits:* Expanded catalog across all 3 themes with **Theme Synergy bonuses** (grouping 3+ matching exhibits in one wing adds +10% appeal).
  - *Amenities:* All Level 1 amenities **plus** Cafe/Gift Shop (extra income + comfort) and Info Kiosk/Signage (reduces confusion/crowding penalty).
  - *Staff:* Janitor, **Docent/Guide**, and **Security Guard**.
- **Visitor Types:**
  - *Casual Tourists* & *Families* (from Level 1)
  - *Students* (love Science & Space + Docent talks)
  - *Art Critics / VIPs* (strict standards on cleanliness, exhibit variety, and crowd flow)
- **Scripted Events:**
  1. **Afternoon Rush Hour:** Heavy wave testing doorway flow and amenity capacity.
  2. **Exhibit Maintenance / Spill Incident:** Requires prompt Janitor/Security response.
  3. **VIP Critic Inspection:** A high-impact visitor whose satisfaction score heavily influences the final rating.
- **Win Objectives:**
  - Achieve **≥ 85% average visitor satisfaction**.
  - Host at least **40 visitors** before closing time.
  - Pass the **VIP Critic inspection** with a ≥ 80% personal rating.
  - Achieve a **positive daily profit** (total revenue ≥ total expenses).
- **Design Purpose:** Challenge the player to combine spatial layout, theme synergy, full staff coordination, pricing strategy, and reactive event management.

---

## 6. Key Interface & HUD Plan (Preview for Phase 2)
- **Top Bar:** Level name, Day timer + Speed controls (`Pause`, `1x`, `2x`), Cash (`$`), Visitor Count, Overall Satisfaction (`%` & Stars).
- **Bottom Toolbar:** Categorized build/manage tabs — *Exhibits*, *Amenities*, *Staff*, *Ticket Price*, and *Remove/Move*.
- **World Signifiers:** Floating mood emojis over visitors, cleanliness/wear bars on exhibits, subtle synergy highlight rings when placing themed exhibits.
- **Inspector Panel:** Click any exhibit, staff member, or visitor to see their exact stats and satisfaction breakdown.
- **End-of-Level Summary:** Breakdown of the 5 satisfaction categories, revenue vs. expenses, star rating, and *Retry / Next Level* actions.

---

## 7. Ready for Phase 2
To move smoothly into **Phase 2 (Design & Prototyping)**, confirm:
1. Preferred tech stack (recommended: **HTML5 Canvas + JavaScript/TypeScript** for instant browser playability, or Python/Pygame).
2. Any changes you'd like to the exhibit themes, level goals, or satisfaction weights above.
