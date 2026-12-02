import json
from pathlib import Path


def test_workflow_contract_keeps_verification_independent():
    path = Path("docs/gas-turbine/HIX-GT-WORKFLOW.json")
    contract = json.loads(path.read_text(encoding="utf-8"))
    assert contract["orchestrator"] == "HIX"
    assert contract["verification_owner"] == "VUC"
    assert contract["policy"]["hix_may_self_attest_vuc"] is False
    assert contract["policy"]["missing_evidence_status"] == "UNVERIFIED"
    assert contract["policy"]["manufacturing_release_allowed"] is False
    assert len(contract["jobs"]) >= 4
    assert all(job["evidence"] == "VUC-GT1" for job in contract["jobs"])
