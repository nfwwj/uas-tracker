import re
from datetime import datetime, timedelta, timezone

def extract_uas_data(text):
    text = text.replace("\u00a0", " ")
    application_num = extract_application_num_from_pdf(text)
    permit_no = extract_permit_no_from_pdf(text)
    altitude = extract_height_from_pdf(text)
    if int(altitude) >= 501:
        class_num = 2
    else:
        class_num = 1
    
    activities = extract_activities_from_pdf(text)
    coordinates = extract_coordinates_from_pdf(text)
 
    return {
        "permitNo" : permit_no,
        "applicationNum" : application_num,
        "altitudeFt": altitude,
        "class" : class_num,
        "activities": activities,
        "coordinates": coordinates,
        "fullText": ""
    }



def extract_application_num_from_pdf(text):
    try:
        pattern = r"Application No\.\s*:\s*(CAAS/\S+)"
        application_num = re.search(pattern, text).group(1).strip()
        if not application_num:
            raise ValueError("Could not extract application number.")
        return application_num
    except:
        raise ValueError("Could not extract application number.")


def extract_permit_no_from_pdf(text):
    try:
        pattern = r"Permit No\.[^\S\n]*:[^\S\n]*(.*)"
        permit_no = re.search(pattern, text).group(1).strip()
        if not permit_no:
            raise ValueError("Could not extract permit number.")
        return permit_no
    except:
        raise ValueError("Could not extract permit number.")

def extract_height_from_pdf(text):
    try:
        pattern = r"(\d+)\s*ft"
        altitude = int(re.search(pattern, text).group(1).strip())
       
        if not altitude:
            raise ValueError("Could not extract height.")
        return altitude
    except:
        raise ValueError("Could not extract height.")

def extract_coordinates_from_pdf(text):
    try:
        pattern = (
            r"\b((\d{2})(\d{2})(\d{2}\.\d{2})[NS]"      # latitude:  DDMMSS.ss N/S
            r"[ \t]+"
            r"(\d{3})(\d{2})(\d{2}\.\d{2})[EW])"        # longitude: DDDMMSS.ss E/W
            r"\s*$"                                    # must be the last thing in the text
        )
        match = re.search(pattern, text)
        if not match:
            raise ValueError("Coordinates in incorrect format.")
        
        coords, lat_deg, lat_min, lat_sec, lon_deg, lon_min, lon_sec = match.groups()
        if int(lat_deg) > 90 or int(lon_deg) > 180:
            raise ValueError
        if int(lat_min) > 59 or int(lon_min) > 59 or float(lat_sec) >= 60 or float(lon_sec) >= 60:
            raise ValueError
        return coords
    
    except:
        raise ValueError("Coordinates in incorrect format.")

def extract_activities_from_pdf(text):
    try:
        lines = text.splitlines()
        start_idx = None
        end_idx = None

        # searches up to "Table 1" in PDF
        for i, line in enumerate(lines):
            if start_idx is None and re.search(
                r"Activity Date\s+Activity Time", line 
            ):
                start_idx = i + 1
            elif start_idx is not None and re.match(r"Table 1\.", line.strip()):
                end_idx = i
                break

        if start_idx is None:
            raise ValueError("Could not locate table.")

        # Joins everything into one string so row split cross lines still match
        table = " ".join(lines[start_idx:end_idx]) 

        # Removes operating altitude text as it sits between the activity data    
        table = re.sub(r"\d+\s*ft\s+above\s+mean\s+sea\s+level|\(AMSL\)", " ", table, flags=re.IGNORECASE)

        special = set(re.findall(r"[^A-Za-z0-9\s.]", table))
        if special:
            raise ValueError(f"Special character(s) found in activity table: {' '.join(sorted(special))}")

        date = r"\d{1,2}[\s-]+[A-Za-z]+[\s-]+\d+"
        row_pattern = re.compile(
            rf"\b(?P<date>{date}(?:\s+to\s+{date})?)\s+"
            r"(?P<time>\d{4}LT\s+to\s+\d{4}LT)"
        )

        row_matches = list(row_pattern.finditer(table))

        # check all activities correctly extracted (check num of activities extracted)
        check_all_found(table, row_matches)
        
        rows = []

        # rows = [{'activityDate': '24 May 2026', 'activityTime': '0000LT to 2359LT', 'activityDateTime': '2026-05-24T00:00:00+08:00'}, ...]
        for i in row_matches:
            match = i.groupdict()
            activity_date = " ".join(match["date"].strip().split())
            activity_time = " ".join(match["time"].strip().split())

            end_date = activity_date.split(" to ")[-1] if len(activity_date.split(" to ")) > 1 else None
            end_time = activity_time.split(" to ")[1]

            rows.append(
                {
                    "activityDate": activity_date,
                    "activityTime": activity_time,
                    "activityDateTime": convert_to_dtobj(activity_date, activity_time, end_date, end_time).isoformat(),
                }
            )
   
        if not rows:
            raise ValueError("No activities found in the table.")

        return rows

    except ValueError:
        raise 

    except Exception as e:
        print(e)
        raise ValueError("Something went wrong in extracting activity date and time.")


def convert_to_dtobj(activity_date, activity_time, activity_end_date, activity_end_time):
    ''''''

    def convert(date,time):
        DATE_PATTERN = re.compile(r"\b(\d{1,2})[\s-]+([A-Za-z]+)[\s-]+(\d+)\b")
        TIME_PATTERN = re.compile(r"(\d{2})(\d{2})\s*LT", re.IGNORECASE)

        # Splits date and time into different parts
        date_match = DATE_PATTERN.search(date)
        time_match = TIME_PATTERN.search(time)

        SGT = timezone(timedelta(hours=8))

        MONTHS = {
            "january": 1, "february": 2, "march": 3, "april": 4, "may": 5, "june": 6, "july": 7, "august": 8,
            "september": 9, "october": 10, "november": 11, "december": 12}

        if not date_match or not time_match:
            raise ValueError(f"Unrecognised activity date/time: '{date}', '{time}'")

        day = date_match[1]
        month_name = date_match[2]
        year = date_match[3]

        hour = time_match[1]
        min = time_match[2]

        month = MONTHS.get(month_name.lower())
        if month is None:
            raise ValueError(f"Unrecognised month in '{activity_date}'")

        if len(year) != 4:
            raise ValueError(f"Year incorrectly formatted '{activity_date}'")

        return datetime(int(year), int(month), int(day), int(hour), int(min), tzinfo=SGT)

    start = convert(activity_date, activity_time)

    if activity_end_date:
        end = convert(activity_end_date, activity_end_time)
    else:
        end = convert(activity_date, activity_end_time)

    if start > end:
        raise ValueError(f"Activity ends before it starts: '{activity_date}', '{activity_time}'")
    
    return start

def check_all_found(table, row_matches):
    '''finds every time range in table (representing the num of activity records that SHOULD exist),
     if count of extracted activities != extracted num of time ranges, throw error.'''

    TIME_RANGE = re.compile(
    r"\d+\s*LT\s*(?:to)?\s*\d+\s*LT"               # "to" may be missing
    r"|\d{3,4}\s*(?:LT)?\s*to\s*\d{3,4}",          # "LT" may be missing
    re.IGNORECASE,
)

    matches = len(list(TIME_RANGE.findall(table)))
    diff = abs(matches - len(row_matches))
    if diff != 0:
        raise ValueError(f"Could not read {diff} activity row(s).")


    # found_ends = {m.end("time") for m in row_matches}
    # missed = [m for m in TIME_RANGE.finditer(table) if m.end() not in found_ends]
    # if missed:
    #     snippets = ["'" + " ".join(table[max(0, m.start() - 35):m.end()].split()) + "'" for m in missed]
    #     raise ValueError(f"Could not read {len(missed)} activity row(s): " + "; ".join(snippets))



# str = """
# Application No. : CAAS/AB/2026/0001
# Permit No. : AB1/20260009/0002/ABC/0002
 
# Activity Date Activity Time Operating Altitude
# 13 february 2026 0230LT to 2359LT
# 1200 ft above mean sea level (AMSL)
# 27 May 2026 0000LT to 2359LT
# 30 May 2026 to 31 May 2026 0000LT to 2359LT

# 012345.54N 1034312.32E
# """
# print(extract_uas_data(str))