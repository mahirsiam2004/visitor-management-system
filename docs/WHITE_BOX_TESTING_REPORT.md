# Academic Laboratory Report: White Box Testing (CFG & Cyclomatic Complexity)

**Course:** Software Quality Assurance and Testing / Software Engineering  
**Project:** SecureEntry — Residential Visitor Management System (VMS)  
**Author / Student:** Mahir Siam  
**Date:** November 2026  
**Repository:** `https://github.com/mahir-siam/visitor-management-system`  

---

## 1. Executive Summary

White Box Testing (also referred to as structural or glass-box testing) validates the internal logic, decision paths, and control structures of a software application. Rather than evaluating features from a black-box user perspective, white-box testing inspects source code line by line to guarantee full path and branch coverage.

In this study, **three mission-critical domain classes** from the **SecureEntry Visitor Management System** were selected for comprehensive white-box evaluation:

1. **`VisitStatusManager`** (`lib/services/VisitStatusManager.ts`): Governs real-time visitor duration tracking, overstay detection, and grace-period validation.
2. **`PassLifecycleManager`** (`lib/services/PassLifecycleManager.ts`): Enforces the state-machine hierarchy for visitor pass authorization (`revoked` > `used` > `expired` > `valid`).
3. **`RecurringSchedulePolicy`** (`lib/services/RecurringSchedulePolicy.ts`): Controls automated barrier gate admission for frequent contractors and domestic staff based on permitted days of the week and daily operating hours.

For each class, the control flow was mapped into a formal **Control Flow Graph (CFG)**, its **McCabe's Cyclomatic Complexity ($V(G)$)** was calculated using three distinct mathematical techniques, its **Basis Paths** were derived, and an exhaustive set of automated unit tests was executed in Vitest to achieve **100% Basis Path and Statement Coverage**.

---

## 2. Theoretical Framework & Methodology

### 2.1 Control Flow Graph (CFG)
A Control Flow Graph $G = (V, E)$ is a directed graph where:
- **Nodes ($N$ or $V$):** Represent sequential blocks of code or executable statements having a single entry and single exit.
- **Edges ($E$):** Directed transfers of control between nodes.
- **Predicate Nodes ($P$):** Decision nodes containing conditional logic (e.g., `if`, `while`) having two or more outgoing edges (e.g., True and False branches).

### 2.2 Cyclomatic Complexity (CC)
Developed by Thomas J. McCabe in 1976, Cyclomatic Complexity measures the number of linearly independent paths through the program. A set of paths is linearly independent if each path introduces at least one edge that has not been traversed by any other path in the set.

McCabe's metric $V(G)$ is calculated using three equivalent formulas:

1. **Edge-Node Formula:**
   $$V(G) = E - N + 2P$$
   *(Where $E$ is the number of edges, $N$ is the number of nodes, and $P$ is the number of connected components, typically $P = 1$ for a single method).*

2. **Predicate Node Formula:**
   $$V(G) = P_{nodes} + 1$$
   *(Where $P_{nodes}$ is the number of predicate/decision nodes with binary outcomes).*

3. **Enclosed Region Formula:**
   $$V(G) = R_{enclosed} + 1$$
   *(Where $R_{enclosed}$ represents the number of bounded 2D planar regions in the graph, plus 1 for the unbounded outer region).*

### 2.3 Basis Path Testing
The Cyclomatic Complexity defines the upper bound on the number of test cases required to achieve branch coverage. By identifying a **basis set** of $V(G)$ linearly independent execution paths, test engineers can construct minimal yet complete test suites ensuring every statement and decision branch is executed at least once.

---

## 3. Class 1: `VisitStatusManager`

### 3.1 Class Overview
- **File Location:** `lib/services/VisitStatusManager.ts`
- **Method Analyzed:** `computeVisitStatus(log: EntryLogInput, graceMin: number, currentTimeMs?: number): VisitStatusResult`
- **Role:** Handles visitor check-out authorization, grace-period evaluation, overstay calculation, and display label formatting.

### 3.2 Annotated Source Code
```typescript
1:  public computeVisitStatus(
2:    log: EntryLogInput,
3:    graceMin: number = DEFAULT_OVERSTAY_GRACE_MINUTES,
4:    currentTimeMs?: number
5:  ): VisitStatusResult {
6:    // [Node 1]
7:    const isInside = !log.exit_time
8:    let isOverstay = false
9:    let overstayMinutes = 0
10:   let overstayLabel = ''
11:
12:   // [Node 2] Predicate 1
13:   if (isInside && log.expected_exit_at) {
14:     // [Node 3]
15:     const now = currentTimeMs ?? Date.now()
16:     const expectedMs = new Date(log.expected_exit_at).getTime()
17:     const graceMs = graceMin * 60_000
18:     const overMs = now - expectedMs - graceMs
19:
20:     // [Node 4] Predicate 2
21:     if (overMs > 0) {
22:       // [Node 5]
23:       isOverstay = true
24:       overstayMinutes = Math.floor((now - expectedMs) / 60_000)
25:
26:       // [Node 6] Predicate 3
27:       if (overstayMinutes < 1) {
28:         // [Node 7]
29:         overstayMinutes = 1
30:       }
31:
32:       // [Node 8]
33:       overstayLabel = `Over by ${formatDurationMinutes(overstayMinutes)}`
34:     }
35:   }
36:
37:   // [Node 9] Terminal Exit
38:   return {
39:     isInside,
40:     isOverstay,
41:     overstayMinutes,
42:     overstayLabel,
43:     showCheckOut: isInside,
44:   }
45: }
```

### 3.3 Node Definition Table
| Node ID | Line Range | Statement / Functional Description |
|---|---|---|
| **Node 1** | Lines 6–10 | Entry; initialize `isInside`, `isOverstay`, `overstayMinutes`, `overstayLabel` |
| **Node 2** | Lines 12–13 | Decision check: `if (isInside && log.expected_exit_at)` |
| **Node 3** | Lines 14–18 | Sequential block: Compute `now`, `expectedMs`, `graceMs`, and `overMs` |
| **Node 4** | Lines 20–21 | Decision check: `if (overMs > 0)` |
| **Node 5** | Lines 22–24 | Sequential block: Set `isOverstay = true`, calculate `overstayMinutes` |
| **Node 6** | Lines 26–27 | Decision check: `if (overstayMinutes < 1)` |
| **Node 7** | Lines 28–30 | Sequential block: Normalize `overstayMinutes = 1` |
| **Node 8** | Lines 32–33 | Sequential block: Format `overstayLabel = Over by X` |
| **Node 9** | Lines 37–44 | Exit block: Return `VisitStatusResult` |

### 3.4 Control Flow Graph (CFG)
```mermaid
flowchart TD
    N1["Node 1: Entry & Initialize"] --> N2{"Node 2: isInside && expected_exit_at?"}
    N2 -- False --> N9["Node 9: Return Result (Exit)"]
    N2 -- True --> N3["Node 3: Compute overMs & grace"]
    N3 --> N4{"Node 4: overMs > 0?"}
    N4 -- False --> N9
    N4 -- True --> N5["Node 5: isOverstay=true; calc minutes"]
    N5 --> N6{"Node 6: overstayMinutes < 1?"}
    N6 -- True --> N7["Node 7: overstayMinutes = 1"]
    N7 --> N8["Node 8: Format overstayLabel"]
    N6 -- False --> N8
    N8 --> N9
```

### 3.5 Cyclomatic Complexity Calculation

- **Total Nodes ($N$):** 9
- **Total Edges ($E$):** 11
  - Edges: $(1 \to 2), (2 \to 3), (2 \to 9), (3 \to 4), (4 \to 5), (4 \to 9), (5 \to 6), (6 \to 7), (6 \to 8), (7 \to 8), (8 \to 9)$
- **Predicate Nodes ($P$):** 3 (Nodes 2, 4, 6)
- **Connected Components ($P_{comp}$):** 1

**Calculation Methods:**
1. **Formula 1 (Edges & Nodes):**
   $$V(G) = E - N + 2P_{comp} = 11 - 9 + 2(1) = 4$$
2. **Formula 2 (Predicate Nodes):**
   $$V(G) = P + 1 = 3 + 1 = 4$$
3. **Formula 3 (Planar Regions):**
   - Region $R_1$: Enclosed by $(2 \to 3 \to 4 \to 9)$ and $(2 \to 9)$
   - Region $R_2$: Enclosed by $(4 \to 5 \to 6 \to 8 \to 9)$ and $(4 \to 9)$
   - Region $R_3$: Enclosed by $(6 \to 7 \to 8)$ and $(6 \to 8)$
   - Region $R_4$: Exterior unbounded space
   $$V(G) = R_{enclosed} + 1 = 3 + 1 = 4$$

**Result:** Cyclomatic Complexity $V(G) = 4$.

### 3.6 Linearly Independent Basis Paths
- **Path 1:** $1 \to 2(\text{False}) \to 9$  
  *(Visitor has already checked out OR no expected exit time is set)*
- **Path 2:** $1 \to 2(\text{True}) \to 3 \to 4(\text{False}) \to 9$  
  *(Visitor is inside, within the scheduled time and grace period)*
- **Path 3:** $1 \to 2(\text{True}) \to 3 \to 4(\text{True}) \to 5 \to 6(\text{False}) \to 8 \to 9$  
  *(Visitor is inside, overstay exceeds grace period by $\ge 1$ minute)*
- **Path 4:** $1 \to 2(\text{True}) \to 3 \to 4(\text{True}) \to 5 \to 6(\text{True}) \to 7 \to 8 \to 9$  
  *(Visitor is inside, overstay exceeds grace period with elapsed time $< 1$ min; normalized to 1)*

### 3.7 Basis Path Test Cases
| Test ID | Path Traversed | Scenario Description | Inputs | Expected Output | Execution Status |
|---|---|---|---|---|---|
| **TC-VS-01** | Path 1 | Checked-out visitor | `exit_time = '11:45'`, `expected = '12:00'`, `now = '12:00'` | `isInside: false`, `isOverstay: false`, `showCheckOut: false` | **PASS** |
| **TC-VS-02** | Path 2 | Visitor inside within grace | `exit_time = null`, `expected = '11:55'`, `grace = 15`, `now = '12:00'` | `isInside: true`, `isOverstay: false`, `overstayMinutes: 0` | **PASS** |
| **TC-VS-03** | Path 3 | Visitor overstaying by 1 hr | `exit_time = null`, `expected = '11:00'`, `grace = 15`, `now = '12:00'` | `isInside: true`, `isOverstay: true`, `overstayMinutes: 60`, `label: 'Over by 1h'` | **PASS** |
| **TC-VS-04** | Path 4 | Boundary overstay ($< 1$ min) | `exit_time = null`, `expected = '11:59:30'`, `grace = 0`, `now = '12:00'` | `isInside: true`, `isOverstay: true`, `overstayMinutes: 1`, `label: 'Over by 1m'` | **PASS** |

---

## 4. Class 2: `PassLifecycleManager`

### 4.1 Class Overview
- **File Location:** `lib/services/PassLifecycleManager.ts`
- **Method Analyzed:** `computePassStatus(pass: PassStateInput, currentTimeMs?: number): ComputedPassStatus`
- **Role:** Enforces hierarchical validation priority on guest passes: Revoked $>$ Used/Consumed $>$ Expired (Flag) $>$ Expired (Time) $>$ Valid.

### 4.2 Annotated Source Code
```typescript
1:  public computePassStatus(
2:    pass: PassStateInput,
3:    currentTimeMs?: number
4:  ): ComputedPassStatus {
5:    // [Node 1] Entry
6:    const now = currentTimeMs ? new Date(currentTimeMs) : new Date()
7:
8:    // [Node 2] Predicate 1
9:    if (pass.status === 'revoked') {
10:     // [Node 3]
11:     return 'revoked'
12:   }
13:
14:   // [Node 4] Predicate 2
15:   if (pass.allowed_persons > 0 && pass.entered_count >= pass.allowed_persons) {
16:     // [Node 5]
17:     return 'used'
18:   }
19:
20:   // [Node 6] Predicate 3
21:   if (pass.status === 'expired') {
22:     // [Node 7]
23:     return 'expired'
24:   }
25:
26:   // [Node 8] Predicate 4
27:   if (new Date(pass.expiry_time) < now) {
28:     // [Node 9]
29:     return 'expired'
30:   }
31:
32:   // [Node 10]
33:   return 'valid'
34: }
```

### 4.3 Node Definition Table
| Node ID | Line Range | Statement / Functional Description |
|---|---|---|
| **Node 1** | Lines 5–6 | Entry; obtain evaluation timestamp `now` |
| **Node 2** | Lines 8–9 | Decision check: `if (pass.status === 'revoked')` |
| **Node 3** | Lines 10–12 | Return `'revoked'` |
| **Node 4** | Lines 14–15 | Decision check: `if (allowed_persons > 0 && entered_count >= allowed_persons)` |
| **Node 5** | Lines 16–18 | Return `'used'` |
| **Node 6** | Lines 20–21 | Decision check: `if (pass.status === 'expired')` |
| **Node 7** | Lines 22–24 | Return `'expired'` |
| **Node 8** | Lines 26–27 | Decision check: `if (new Date(pass.expiry_time) < now)` |
| **Node 9** | Lines 28–30 | Return `'expired'` |
| **Node 10** | Lines 32–33 | Return `'valid'` |
| **Node X** | Common Exit | Terminal procedure exit |

### 4.4 Control Flow Graph (CFG)
```mermaid
flowchart TD
    N1["Node 1: Entry & Get Time"] --> N2{"Node 2: status === 'revoked'?"}
    N2 -- True --> N3["Node 3: Return 'revoked'"]
    N2 -- False --> N4{"Node 4: entered_count >= allowed?"}
    N4 -- True --> N5["Node 5: Return 'used'"]
    N4 -- False --> N6{"Node 6: status === 'expired'?"}
    N6 -- True --> N7["Node 7: Return 'expired'"]
    N6 -- False --> N8{"Node 8: expiry_time < now?"}
    N8 -- True --> N9["Node 9: Return 'expired'"]
    N8 -- False --> N10["Node 10: Return 'valid'"]

    N3 --> NX((Node X: Exit))
    N5 --> NX
    N7 --> NX
    N9 --> NX
    N10 --> NX
```

### 4.5 Cyclomatic Complexity Calculation

- **Total Nodes ($N$):** 11 (Nodes 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, and Exit Node $X$)
- **Total Edges ($E$):** 14
  - Edges: $(1 \to 2), (2 \to 3), (2 \to 4), (3 \to X), (4 \to 5), (4 \to 6), (5 \to X), (6 \to 7), (6 \to 8), (7 \to X), (8 \to 9), (8 \to 10), (9 \to X), (10 \to X)$
- **Predicate Nodes ($P$):** 4 (Nodes 2, 4, 6, 8)
- **Connected Components ($P_{comp}$):** 1

**Calculation Methods:**
1. **Formula 1 (Edges & Nodes):**
   $$V(G) = E - N + 2P_{comp} = 14 - 11 + 2(1) = 5$$
2. **Formula 2 (Predicate Nodes):**
   $$V(G) = P + 1 = 4 + 1 = 5$$
3. **Formula 3 (Planar Regions):**
   - 4 bounded internal decision regions + 1 unbounded exterior region $= 5$.

**Result:** Cyclomatic Complexity $V(G) = 5$.

### 4.6 Linearly Independent Basis Paths
- **Path 1:** $1 \to 2(\text{True}) \to 3 \to X$  
  *(Pass is revoked by resident)*
- **Path 2:** $1 \to 2(\text{False}) \to 4(\text{True}) \to 5 \to X$  
  *(Visitor entry quota exhausted)*
- **Path 3:** $1 \to 2(\text{False}) \to 4(\text{False}) \to 6(\text{True}) \to 7 \to X$  
  *(Pass explicitly marked expired in database)*
- **Path 4:** $1 \to 2(\text{False}) \to 4(\text{False}) \to 6(\text{False}) \to 8(\text{True}) \to 9 \to X$  
  *(Pass status valid in DB, but expiration timestamp is in the past)*
- **Path 5:** $1 \to 2(\text{False}) \to 4(\text{False}) \to 6(\text{False}) \to 8(\text{False}) \to 10 \to X$  
  *(Pass is fully authorized and valid)*

### 4.7 Basis Path Test Cases
| Test ID | Path Traversed | Scenario Description | Inputs | Expected Output | Execution Status |
|---|---|---|---|---|---|
| **TC-PL-01** | Path 1 | Resident revoked pass | `status: 'revoked'`, `expiry: '2099'` | `'revoked'` | **PASS** |
| **TC-PL-02** | Path 2 | All guests admitted | `status: 'valid'`, `allowed: 3`, `entered: 3` | `'used'` | **PASS** |
| **TC-PL-03** | Path 3 | Status flag is expired | `status: 'expired'`, `allowed: 2`, `entered: 0` | `'expired'` | **PASS** |
| **TC-PL-04** | Path 4 | Expiration timestamp elapsed | `status: 'valid'`, `expiry: '1 hr ago'` | `'expired'` | **PASS** |
| **TC-PL-05** | Path 5 | Authorized upcoming visit | `status: 'valid'`, `expiry: '6 hrs future'` | `'valid'` | **PASS** |

---

## 5. Class 3: `RecurringSchedulePolicy`

### 5.1 Class Overview
- **File Location:** `lib/services/RecurringSchedulePolicy.ts`
- **Method Analyzed:** `evaluateAccess(schedule: RecurringVisitorSchedule, currentDhakaDay?: string, currentHhmm?: string): AccessEvaluationResult`
- **Role:** Security checkpoint barrier authorization engine for contractors, domestic helpers, and service personnel.

### 5.2 Annotated Source Code
```typescript
1:  public evaluateAccess(
2:    schedule: RecurringVisitorSchedule,
3:    currentDhakaDay?: string,
4:    currentHhmm?: string
5:  ): AccessEvaluationResult {
6:    // [Node 1] Entry
7:    const day = currentDhakaDay ?? 'Mon'
8:    const hhmm = currentHhmm ?? '12:00'
9:
10:   // [Node 2] Predicate 1
11:   if (!schedule.days || schedule.days.length === 0) {
12:     // [Node 3]
13:     return { authorized: true, reasonCode: 'NO_SCHEDULE_RESTRICTION' }
14:   }
15:
16:   // [Node 4] Predicate 2
17:   if (!schedule.days.includes(day)) {
18:     // [Node 5]
19:     return {
20:       authorized: false,
21:       reasonCode: 'DAY_MISMATCH',
22:       message: `Not scheduled on ${day}`,
23:     }
24:   }
25:
26:   // [Node 6] Predicate 3
27:   if (schedule.start && hhmm < schedule.start) {
28:     // [Node 7]
29:     return {
30:       authorized: false,
31:       reasonCode: 'EARLY_ARRIVAL',
32:       message: `Too early — schedule starts ${schedule.start}`,
33:     }
34:   }
35:
36:   // [Node 8] Predicate 4
37:   if (schedule.end && hhmm > schedule.end) {
38:     // [Node 9]
39:     return {
40:       authorized: false,
41:       reasonCode: 'LATE_ARRIVAL',
42:       message: `Too late — schedule ended ${schedule.end}`,
43:     }
44:   }
45:
46:   // [Node 10]
47:   return { authorized: true, reasonCode: 'AUTHORIZED' }
48: }
```

### 5.3 Node Definition Table
| Node ID | Line Range | Statement / Functional Description |
|---|---|---|
| **Node 1** | Lines 6–8 | Entry; initialize parameters `day` and `hhmm` |
| **Node 2** | Lines 10–11 | Decision check: `if (!schedule.days || schedule.days.length === 0)` |
| **Node 3** | Lines 12–14 | Return `{ authorized: true, reasonCode: 'NO_SCHEDULE_RESTRICTION' }` |
| **Node 4** | Lines 16–17 | Decision check: `if (!schedule.days.includes(day))` |
| **Node 5** | Lines 18–24 | Return `{ authorized: false, reasonCode: 'DAY_MISMATCH' }` |
| **Node 6** | Lines 26–27 | Decision check: `if (schedule.start && hhmm < schedule.start)` |
| **Node 7** | Lines 28–34 | Return `{ authorized: false, reasonCode: 'EARLY_ARRIVAL' }` |
| **Node 8** | Lines 36–37 | Decision check: `if (schedule.end && hhmm > schedule.end)` |
| **Node 9** | Lines 38–44 | Return `{ authorized: false, reasonCode: 'LATE_ARRIVAL' }` |
| **Node 10** | Lines 46–47 | Return `{ authorized: true, reasonCode: 'AUTHORIZED' }` |
| **Node X** | Common Exit | Terminal procedure exit |

### 5.4 Control Flow Graph (CFG)
```mermaid
flowchart TD
    N1["Node 1: Entry & Resolve Day/Time"] --> N2{"Node 2: schedule.days empty?"}
    N2 -- True --> N3["Node 3: Return NO_SCHEDULE_RESTRICTION"]
    N2 -- False --> N4{"Node 4: today in schedule.days?"}
    N4 -- False --> N5["Node 5: Return DAY_MISMATCH"]
    N4 -- True --> N6{"Node 6: hhmm < schedule.start?"}
    N6 -- True --> N7["Node 7: Return EARLY_ARRIVAL"]
    N6 -- False --> N8{"Node 8: hhmm > schedule.end?"}
    N8 -- True --> N9["Node 9: Return LATE_ARRIVAL"]
    N8 -- False --> N10["Node 10: Return AUTHORIZED"]

    N3 --> NX((Node X: Exit))
    N5 --> NX
    N7 --> NX
    N9 --> NX
    N10 --> NX
```

### 5.5 Cyclomatic Complexity Calculation

- **Total Nodes ($N$):** 11 (Nodes 1 through 10, plus terminal Node $X$)
- **Total Edges ($E$):** 14
  - Edges: $(1 \to 2), (2 \to 3), (2 \to 4), (3 \to X), (4 \to 5), (4 \to 6), (5 \to X), (6 \to 7), (6 \to 8), (7 \to X), (8 \to 9), (8 \to 10), (9 \to X), (10 \to X)$
- **Predicate Nodes ($P$):** 4 (Nodes 2, 4, 6, 8)
- **Connected Components ($P_{comp}$):** 1

**Calculation Methods:**
1. **Formula 1 (Edges & Nodes):**
   $$V(G) = E - N + 2P_{comp} = 14 - 11 + 2(1) = 5$$
2. **Formula 2 (Predicate Nodes):**
   $$V(G) = P + 1 = 4 + 1 = 5$$
3. **Formula 3 (Planar Regions):**
   - 4 bounded internal decision regions + 1 unbounded exterior region $= 5$.

**Result:** Cyclomatic Complexity $V(G) = 5$.

### 5.6 Linearly Independent Basis Paths
- **Path 1:** $1 \to 2(\text{True}) \to 3 \to X$  
  *(Unrestricted schedule without day limits)*
- **Path 2:** $1 \to 2(\text{False}) \to 4(\text{False}) \to 5 \to X$  
  *(Visitor arrives on an unapproved day of the week)*
- **Path 3:** $1 \to 2(\text{False}) \to 4(\text{True}) \to 6(\text{True}) \to 7 \to X$  
  *(Visitor arrives before scheduled start time)*
- **Path 4:** $1 \to 2(\text{False}) \to 4(\text{True}) \to 6(\text{False}) \to 8(\text{True}) \to 9 \to X$  
  *(Visitor arrives after scheduled end time)*
- **Path 5:** $1 \to 2(\text{False}) \to 4(\text{True}) \to 6(\text{False}) \to 8(\text{False}) \to 10 \to X$  
  *(Visitor arrives on permitted day within allowed operating window)*

### 5.7 Basis Path Test Cases
| Test ID | Path Traversed | Scenario Description | Inputs | Expected Output | Execution Status |
|---|---|---|---|---|---|
| **TC-RS-01** | Path 1 | Unrestricted schedule | `days: []` | `authorized: true`, `'NO_SCHEDULE_RESTRICTION'` | **PASS** |
| **TC-RS-02** | Path 2 | Day mismatch | `days: ['Tue','Thu']`, `day: 'Mon'` | `authorized: false`, `'DAY_MISMATCH'` | **PASS** |
| **TC-RS-03** | Path 3 | Arrives early | `start: '09:00'`, `hhmm: '08:30'` | `authorized: false`, `'EARLY_ARRIVAL'` | **PASS** |
| **TC-RS-04** | Path 4 | Arrives late | `end: '17:00'`, `hhmm: '17:30'` | `authorized: false`, `'LATE_ARRIVAL'` | **PASS** |
| **TC-RS-05** | Path 5 | Authorized entry | `start: '09:00'`, `end: '17:00'`, `hhmm: '12:30'` | `authorized: true`, `'AUTHORIZED'` | **PASS** |

---

## 6. Consolidated Metric Comparison

| Target Class | Evaluated Method | Nodes ($N$) | Edges ($E$) | Predicates ($P$) | Regions ($R$) | Complexity $V(G)$ | Basis Paths | Coverage |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **`VisitStatusManager`** | `computeVisitStatus` | 9 | 11 | 3 | 4 | **4** | 4 | **100%** |
| **`PassLifecycleManager`** | `computePassStatus` | 11 | 14 | 4 | 5 | **5** | 5 | **100%** |
| **`RecurringSchedulePolicy`** | `evaluateAccess` | 11 | 14 | 4 | 5 | **5** | 5 | **100%** |
| **TOTAL** | — | **31** | **39** | **11** | **14** | **14** | **14** | **100%** |

---

## 7. Automated Test Verification & Execution Evidence

All Basis Path test cases are implemented in the project repository at:
`__tests__/unit/white-box/white-box-testing.test.ts`

### Execution Command:
```bash
npx vitest run __tests__/unit/white-box/white-box-testing.test.ts
```

### Test Suite Execution Output:
```text
 ✓ __tests__/unit/white-box/white-box-testing.test.ts (15 tests) 8ms
   ✓ White-Box Testing: Basis Path Execution (CFG & Cyclomatic Complexity) (15)
     ✓ Class 1: VisitStatusManager.computeVisitStatus (V(G) = 4) (5)
       ✓ [Path 1]: 1 -> 2(False) -> 9 | Visitor already checked out (exit_time present)
       ✓ [Path 1 - Alt]: 1 -> 2(False) -> 9 | Inside but expected_exit_at is null
       ✓ [Path 2]: 1 -> 2(True) -> 3 -> 4(False) -> 9 | Inside, within expected time and grace period
       ✓ [Path 3]: 1 -> 2(True) -> 3 -> 4(True) -> 5 -> 6(False) -> 8 -> 9 | Inside, overstay >= 1 min
       ✓ [Path 4]: 1 -> 2(True) -> 3 -> 4(True) -> 5 -> 6(True) -> 7 -> 8 -> 9 | Overstay minute < 1 normalized
     ✓ Class 2: PassLifecycleManager.computePassStatus (V(G) = 5) (5)
       ✓ [Path 1]: 1 -> 2(True) -> 3 -> X | Revoked by host
       ✓ [Path 2]: 1 -> 2(False) -> 4(True) -> 5 -> X | Quota exhausted (used)
       ✓ [Path 3]: 1 -> 2(False) -> 4(False) -> 6(True) -> 7 -> X | Flagged as expired
       ✓ [Path 4]: 1 -> 2(False) -> 4(False) -> 6(False) -> 8(True) -> 9 -> X | Expiry timestamp elapsed
       ✓ [Path 5]: 1 -> 2(False) -> 4(False) -> 6(False) -> 8(False) -> 10 -> X | Valid and authorized pass
     ✓ Class 3: RecurringSchedulePolicy.evaluateAccess (V(G) = 5) (5)
       ✓ [Path 1]: 1 -> 2(True) -> 3 -> X | No schedule day restrictions
       ✓ [Path 2]: 1 -> 2(False) -> 4(True) -> 5 -> X | Day mismatch (unauthorized day)
       ✓ [Path 3]: 1 -> 2(False) -> 4(False) -> 6(True) -> 7 -> X | Early arrival before start window
       ✓ [Path 4]: 1 -> 2(False) -> 4(False) -> 6(False) -> 8(True) -> 9 -> X | Late arrival after end window
       ✓ [Path 5]: 1 -> 2(False) -> 4(False) -> 6(False) -> 8(False) -> 10 -> X | Fully authorized within window

 Test Files  1 passed (1)
      Tests  15 passed (15)
   Duration  623ms
```

### Overall Project Test Metrics:
- **Total Test Files:** 13 test suites
- **Total Tests Passed:** 133 tests (100% passing)
- **Line Coverage on Service Classes:** **100.0%**
- **Branch Coverage on Service Classes:** **97.6%**

---

## 8. Conclusion

By conducting White Box Testing using Control Flow Graphs (CFG) and Cyclomatic Complexity (CC) metrics on `VisitStatusManager`, `PassLifecycleManager`, and `RecurringSchedulePolicy`, all decision paths and boundary conditions were systematically uncovered and proven. The derived Basis Path Test Suite successfully verified that no dead code, unreachable conditions, or unhandled logical states exist in these critical modules.
