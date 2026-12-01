# HIX workflow for photonic-computer engineering agents

**Status:** orchestration contract proposal; not a claim of complete end-to-end runtime integration.

## 1. Responsibility boundaries

- OIX owns photonics-domain literature, research interpretation and optical architecture tools.
- ParametrIX owns requirements, CAD/CAE/CAM artifacts and engineering HMI.
- VUC independently validates declared invariants, evidence provenance and benchmark artifacts.
- HIX provides agent/session lifecycle, tool routing, policy enforcement and versioned request/result envelopes.

HIX must not become the source of physical constants, photonic process rules, foundry sign-off or VUC verdict logic.

## 2. Suggested agent roles

1. Requirements analyst: converts the product brief into testable requirements; does not invent targets.
2. Photonics researcher: retrieves OIX references and extracts claims with DOI, version and access status.
3. PIC architect: compares TFLN, SiN, silicon and hybrid integration.
4. CAD agent: creates parameterized geometry and package models in ParametrIX.
5. CAE agent: configures optical, RF, thermal and mechanical analysis; records assumptions and convergence.
6. CAM planner: creates process planning only from named PDK and approved process metadata; otherwise returns REQUIRES_PDK.
7. Verification agent: submits immutable evidence bundles to VUC; cannot self-approve.
8. Benchmark analyst: runs workload tests and full-system power accounting; cannot claim TOP500 status without HPL evidence.

## 3. Workflow

REQUIREMENTS → RESEARCH → ARCHITECTURE → CAD → CAE → CAM_PLAN → VUC_VERIFY → HUMAN_REVIEW → RELEASE

Each transition requires immutable artifact references and SHA-256 hashes; schema version, repository and commit SHA; source classification (LITERATURE, ANALYTICAL, SIMULATED, MEASURED, DECLARED, MISSING); tool/solver versions, units and assumptions; explicit gate result and owner.

If a prerequisite is missing, return BLOCKED or UNVERIFIED, not a synthetic PASS.

## 4. Research and copyright policy

Agents cite DOI and verified repository/publisher links from OIX. Do not copy publisher PDFs into generated artifacts unless the exact version's license permits redistribution. The supplied grant list is funding context, not scientific validation.

## 5. Benchmark policy

TOP500-oriented claims require measured HPL/LINPACK results and complete system boundary. Photonic MAC/s, baud rate, specialized ray tracing or optical-core energy cannot be represented as a TOP500 score. Attach raw benchmark output, precision, correctness checks, wall-power measurements, thermal traces and independent review.

## 6. Current implementation limit

This document describes target orchestration policy. Existing HIX schemas and validators do not by themselves implement the complete agent team, real OIX/ParametrIX/VUC API calls, CAD/CAE/CAM execution or hardware benchmarking.
