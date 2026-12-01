# HIX Runtime Contract — Complete Device Ecosystem

**Status:** interface/orchestration contract; does not claim a production device runtime exists.  
**Owner:** HIX — Harness integrated into ParametrIX.  
**Policy:** fail-closed; no mock presented as a real provider or device.

## 1. Responsibility

HIX manages agent/session lifecycle, tool routing, policy enforcement and adapters used by ParametrIX to operate the computer and supported ecosystem. ParametrIX owns product HMI and system architecture. OIX owns photonic-domain capability definitions. VUC independently verifies evidence and acceptance claims.

HIX is not a competing OS, device firmware, photonic design tool or verification authority.

## 2. Runtime domains

The contract must represent these domains without implying every adapter is implemented:
- host compute, memory, storage and system telemetry;
- PIC control plane: source/laser control, bias, tuning, monitor taps and thermal telemetry where hardware supports them;
- optical I/O: transceivers, fiber-link and optical power/status interfaces;
- electro-optic conversion: DAC/ADC, RF driver, TIA and detector telemetry;
- power subsystem: battery/BMS, charger, USB-C PD or selected charging protocol, adapter and power telemetry;
- thermal subsystem: sensors, fans/pumps and power/thermal policy;
- external ecosystem: dock, expansion module, display, network, storage and supported peripherals;
- engineering/service tools: calibration, diagnostics, programming, metrology and maintenance records.

## 3. Adapter contract

Each adapter publishes stable provider/device ID and exact model/revision; transport (local API, MCP, USB, PCIe, I2C, SPI, Ethernet or other declared protocol); capability set and unsupported operations; schema/version; units/ranges/precision/sampling semantics; authorization/safety policy; timeout/retry/cancellation/fault behavior; provenance/evidence links; implementation maturity.

No adapter may claim a device capability solely from a model name, documentation example or simulated response. A simulator identifies itself as SIMULATOR and emits SYNTHETIC_TEST_FIXTURE evidence.

## 4. Operation classes

1. Observe: read telemetry, health and device state.
2. Configure: change declared parameters within device limits.
3. Calibrate: execute approved procedure and record reference/instrument metadata.
4. Diagnose: run approved self-tests and collect logs.
5. Operate: dispatch supported workloads through explicit capability contracts.
6. Service: maintenance actions with authorization, preconditions and audit trail.

Safety-sensitive actions require explicit policy authorization, precondition checks and auditable operator identity. Missing authorization or device identity means fail closed.

## 5. Event and evidence model

Each operation records correlation/session ID, actor, adapter/provider version, device identity, request schema version, timestamps, parameters, units, result, error/fault state and evidence references. Credentials must never be stored in transcripts or evidence payloads.

HIX may collect evidence metadata but does not certify physical truth. VUC verifies evidence structure, hashes, signatures and declared acceptance rules.

## 6. Lifecycle and ecosystem coverage

The runtime roadmap covers boot/provisioning, charging and battery status, dock/peripheral discovery, optical source initialization, link calibration, PIC health, workload dispatch, thermal/power management, diagnostics, firmware/software updates, service mode and retirement workflows.

Unsupported hardware remains UNAVAILABLE or NOT_IMPLEMENTED; no mock provider may count as operational coverage.

## 7. Required test tiers

- schema and adapter contract tests;
- deterministic simulator tests, explicitly labelled synthetic;
- hardware-in-the-loop tests against identified devices;
- fault injection and recovery tests;
- long-duration thermal/power/optical stability tests;
- end-to-end workload tests with independent VUC evidence.

A passing simulator test proves only the simulator contract, not physical hardware operation.

## 8. Explicit non-claims

This document does not assert that HIX currently controls a laser, charger, BMS, PIC, detector, dock or production device. It defines the contract and acceptance path. Production readiness requires implemented adapters, device access, tests, security review and measured evidence.
