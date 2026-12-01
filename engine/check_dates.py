#!/usr/bin/env python3
"""
Prints current Australia/Sydney and America/New_York dates & times using pure Python stdlib
(works on Windows even without tzdata installed).
"""

import datetime
import json


def nth_weekday_of_month(year: int, month: int, weekday: int, n: int) -> datetime.date:
    first = datetime.date(year, month, 1)
    offset = (weekday - first.weekday()) % 7
    return first + datetime.timedelta(days=offset + (n - 1) * 7)


def is_sydney_dst(utc_dt: datetime.datetime) -> bool:
    # First Sunday in October 02:00 AEST (UTC+10 -> 16:00 UTC prev day) to First Sunday in April 03:00 AEDT (UTC+11 -> 16:00 UTC prev day)
    y = utc_dt.year
    apr_sun = nth_weekday_of_month(y, 4, 6, 1)
    oct_sun = nth_weekday_of_month(y, 10, 6, 1)
    end_dst = datetime.datetime(apr_sun.year, apr_sun.month, apr_sun.day, 3, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=11))).astimezone(datetime.timezone.utc)
    start_dst = datetime.datetime(oct_sun.year, oct_sun.month, oct_sun.day, 2, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=10))).astimezone(datetime.timezone.utc)
    return utc_dt < end_dst or utc_dt >= start_dst


def is_ny_dst(utc_dt: datetime.datetime) -> bool:
    # Second Sunday in March 02:00 EST (07:00 UTC) to First Sunday in November 02:00 EDT (06:00 UTC)
    y = utc_dt.year
    mar_sun = nth_weekday_of_month(y, 3, 6, 2)
    nov_sun = nth_weekday_of_month(y, 11, 6, 1)
    start_dst = datetime.datetime(mar_sun.year, mar_sun.month, mar_sun.day, 7, 0, tzinfo=datetime.timezone.utc)
    end_dst = datetime.datetime(nov_sun.year, nov_sun.month, nov_sun.day, 6, 0, tzinfo=datetime.timezone.utc)
    return start_dst <= utc_dt < end_dst


def main():
    utc_now = datetime.datetime.now(datetime.timezone.utc)
    syd_offset = 11 if is_sydney_dst(utc_now) else 10
    ny_offset = -4 if is_ny_dst(utc_now) else -5

    syd = utc_now.astimezone(datetime.timezone(datetime.timedelta(hours=syd_offset)))
    ny = utc_now.astimezone(datetime.timezone(datetime.timedelta(hours=ny_offset)))

    print(
        json.dumps(
            {
                "utc": utc_now.isoformat(),
                "sydney_date": syd.strftime("%Y-%m-%d"),
                "sydney_weekday": syd.strftime("%A"),
                "sydney_time": syd.strftime("%Y-%m-%d %H:%M:%S"),
                "ny_date": ny.strftime("%Y-%m-%d"),
                "ny_weekday": ny.strftime("%A"),
                "ny_time": ny.strftime("%Y-%m-%d %H:%M:%S"),
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
