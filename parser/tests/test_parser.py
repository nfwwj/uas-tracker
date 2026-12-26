import pytest
from parser import extract_uas_data
from pathlib import Path
from fastapi.testclient import TestClient
from main import app

text = None
file = Path(__file__).parent / "fixtures" / "permit.txt"
with open(file, 'r') as data:
    text = data.read()

data = extract_uas_data(text)

def test_extracted_data():
    assert data["applicationNum"] == "CAAS/AB/2026/0001"
    assert data["permitNo"] == "AB1/20260009/0002/ABC/0002"
    assert data["altitudeFt"] == 1200
    assert data["class"] == 2
    assert data["coordinates"] == "012345.54N 1034312.32E"

def test_extracted_activities():
    assert len(data["activities"]) == 12
    assert data["activities"][0] == {'activityDate': '24 May 2026', 'activityTime': '0000LT to 2359LT', 'activityDateTime': '2026-05-24T00:00:00+08:00'}
    assert data["activities"][2] == {'activityDate': '30 May 2026 to 31 May 2026', 'activityTime': '0000LT to 2359LT', 'activityDateTime': '2026-05-30T00:00:00+08:00'}
    assert data["activities"][-1] == {'activityDate': '26 July 2026', 'activityTime': '0000LT to 2359LT', 'activityDateTime': '2026-07-26T00:00:00+08:00'}

def test_time_wrapped_lines():
    messy = text.replace("0000LT to", "0000LT\n to").replace(" May ", "\u00a0May\n")
    messydata = extract_uas_data(messy)
    assert messydata["activities"] == data["activities"]
    assert len(messydata["activities"]) == len(data["activities"])


ROW = "27 May 2026 0000LT to 2359LT"
RANGE = "30 May 2026 to 31 May 2026 0000LT to 2359LT"

@pytest.mark.parametrize("old, new, error", [
    # date
    pytest.param(ROW, "0000LT to 2359LT", "Could not read 1 activity row", id="missing date"),
    pytest.param(ROW, "27 Mayy 2026 0000LT to 2359LT", "Unrecognised month", id="month typo"),
    pytest.param(ROW, "32 May 2026 0000LT to 2359LT", "day is out of range", id="day 32"),
    pytest.param(ROW, "31 June 2026 0000LT to 2359LT", "day is out of range", id="31 June"),
    pytest.param(ROW, "29 February 2026 0000LT to 2359LT", "day is out of range", id="29 Feb non-leap"),
    pytest.param(ROW, "27 May 26 0000LT to 2359LT", "Year incorrectly formatted", id="2-digit year"),
    pytest.param(ROW, "27 May 20266 0000LT to 2359LT", "Year incorrectly formatted", id="5-digit year"),
    pytest.param(ROW, "27/05/2026 0000LT to 2359LT", "Special character.*: /$", id="slashes"),
    pytest.param(ROW, "2026-05-27 0000LT to 2359LT", "Special character.*: -$", id="iso date"),
    pytest.param(ROW, "27-May-2026 0000LT to 2359LT", "Special character.*: -$", id="dashes in date"),
    pytest.param(ROW, "May 27 2026 0000LT to 2359LT", "Could not read 1 activity row", id="month first"),
    pytest.param(ROW, "27May2026 0000LT to 2359LT", "Could not read 1 activity row", id="no separators"),
    pytest.param(ROW, "27 Sep 2026 0000LT to 2359LT", "Unrecognised month", id="abbreviated month"),

    # time
    pytest.param(ROW, "27 May 2026 000LT to 2359LT", "Could not read 1 activity row", id="3-digit time"),
    pytest.param(ROW, "27 May 2026 2500LT to 2359LT", "hour must be in", id="start hour 25"),
    pytest.param(ROW, "27 May 2026 0060LT to 2359LT", "minute must be in", id="start minute 60"),
    pytest.param(ROW, "27 May 2026 0000LT to 2500LT", "hour must be in", id="end hour 25",),
    pytest.param(ROW, "27 May 2026 0000 to 2359", "Could not read", id="no LT",),
    pytest.param(ROW, "27 May 2026 0000LT 2359LT", "Could not read", id="no 'to'",),
    pytest.param(ROW, "27 May 2026 0000LT - 2359LT", "Special character.*: -$", id="dash between times"),
    # ranges
    pytest.param(RANGE, "30 May 2026 - 31 May 2026 0000LT to 2359LT", "Special character.*: -$", id="dash between dates"),
    pytest.param(RANGE, "30 May 2026 – 31 May 2026 0000LT to 2359LT", "Special character.*: –$", id="en dash between dates"),
    pytest.param(RANGE, "30 May 2026 to 31 May 0000LT to 2359LT", "Could not read 1 activity row", id="range end no year"),
    pytest.param(RANGE, "30 May 2026 to 31 Mayy 2026 0000LT to 2359LT", "Unrecognised month", id="range end month typo",),
    pytest.param(RANGE, "30 May 2026 to 32 May 2026 0000LT to 2359LT", "day is out of range", id="range end day 32",),
    pytest.param(RANGE, "31 May 2026 to 30 May 2026 0000LT to 2359LT", None, id="range ends before start",),])

def test_broken_format_raises(old, new, error):
    with pytest.raises(ValueError, match=error):
        extract_uas_data(text.replace(old, new))


@pytest.mark.parametrize("new, expected", [
    pytest.param("7 May 2026", "2026-05-07T00:00:00+08:00", id="single-digit day"),
    pytest.param("07 May 2026", "2026-05-07T00:00:00+08:00", id="double-digit day"),
    pytest.param("27 may 2026", "2026-05-27T00:00:00+08:00", id="lowercase month"),
    pytest.param("27 MAY 2026", "2026-05-27T00:00:00+08:00", id="uppercase month"),
])
def test_accepted_date_variants(new, expected):
    acts = extract_uas_data(text.replace("27 May 2026", new))["activities"]
    assert len(acts) == 12
    assert acts[1]["activityDateTime"] == expected


client = TestClient(app)

def test_api():
    response = client.post("/parse", json={"text":text})
    assert response.status_code == 200

    response = client.post("/parse", json={"text":""})
    assert response.status_code == 422
    assert response.json()["detail"] == "No permit text provided."

    response = client.post("/parse", json={})
    assert response.status_code == 422

    res = client.post("/parse", json={"text": "foo bar"})
    assert res.status_code == 422  

def test_api_results():
    response = client.post("/parse", json={"text":text})
    data = response.json()
    assert data["applicationNum"] == "CAAS/AB/2026/0001"
    assert data["permitNo"] == "AB1/20260009/0002/ABC/0002"
    assert data["altitudeFt"] == 1200
    assert data["class"] == 2
    assert data["coordinates"] == "012345.54N 1034312.32E"
    assert len(data["activities"]) == 12
    assert data["activities"][0] == {'activityDate': '24 May 2026', 'activityTime': '0000LT to 2359LT', 'activityDateTime': '2026-05-24T00:00:00+08:00'}
    assert data["activities"][2] == {'activityDate': '30 May 2026 to 31 May 2026', 'activityTime': '0000LT to 2359LT', 'activityDateTime': '2026-05-30T00:00:00+08:00'}
    assert data["activities"][-1] == {'activityDate': '26 July 2026', 'activityTime': '0000LT to 2359LT', 'activityDateTime': '2026-07-26T00:00:00+08:00'}



