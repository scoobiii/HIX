# HIX gas-turbine engineering workflow

HIX is the agent/runtime orchestrator embedded in ParametrIX. It selects tools,
dispatches jobs and records execution context; it does not own CAD kernels,
solver truth, physical test results or verification decisions.

## Governed workflow

1. Resolve the ParametrIX library example and immutable source versions.
2. Ask the agent to select an installed CAD/CAE/CAM adapter.
3. Preflight executable availability, version, architecture, input hashes and resource budget.
4. Execute a bounded task; capture stdout/stderr, exit code, environment and output hashes.
5. Submit the evidence envelope to VUC. HIX cannot change UNVERIFIED to PASS.
6. Return artifacts and VUC decision to ParametrIX HMI.

## Tool adapters

- CAD: FreeCAD, CadQuery, Open CASCADE.
- Cycle analysis: OpenMDAO / pyCycle.
- Mesh: Gmsh / meshio.
- CFD: SU2 / OpenFOAM when separately installed and qualified.
- CAM: FreeCAD Path; postprocessor output remains simulation-only until machine-specific review.
- Verification: VUC GT-1 contract.

CI installs only the lightweight reference stack (FreeCAD, Gmsh, CadQuery,
OpenMDAO, meshio) on Ubuntu x86_64. This does not imply that the same native
binaries run on Android/Termux or Debian proot. Runtime installation must match
the host architecture and remain inside the Debian execution boundary.

## Safety and status semantics

Missing executable, missing license, unsupported platform, absent evidence or
failed tool invocation => UNVERIFIED/FAIL, never fabricated PASS. No agent may
issue manufacturing release or authorize a physical turbine test.
