"""Save the latest Kerala PSC and SSC notices to alerts.json for the study app."""
import html
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote, urljoin

import requests
from bs4 import BeautifulSoup

FILE = Path(__file__).with_name("alerts.json")
PSC = "https://www.keralapsc.gov.in/"
SSC = "https://ssc.gov.in/"
# ssc.gov.in builds its page with JavaScript, so read the feed its own notice board uses.
SSC_FEED = SSC + "api/general-website/portal/records"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"}
KEEP_OLD = 50  # notices kept per source after they leave the site's first pages


def get(url, **params):
    r = requests.get(url, params=params, headers=HEADERS, timeout=40)
    r.raise_for_status()
    return r


def clean(s):
    return " ".join(html.unescape(s).replace("\u200b", "").split())


def parse_psc_notifications(page):
    """Gazette notifications: the posts you can apply for."""
    items = []
    for row in BeautifulSoup(page, "html.parser").select("tbody tr")[:10]:
        cells, a = [clean(td.get_text(" ")) for td in row.find_all("td")], row.find("a", href=True)
        if a and len(cells) >= 3:
            link = urljoin(PSC, a["href"])
            item = {"id": link, "source": "Kerala PSC", "type": "Notification",
                    "title": f"{cells[0]} ({cells[1]}), last date {cells[2]}", "link": link}
            if m := re.search(r"(\d\d)/(\d\d)/(\d{4})", cells[0]):
                item["date"] = f"{m[3]}-{m[2]}-{m[1]}T00:00:00+05:30"
            items.append(item)
    return items


def parse_psc_latest(page):
    """Ranked lists, short lists, admission tickets and other updates."""
    items = []
    for row in BeautifulSoup(page, "html.parser").select("tbody tr"):
        a, title, kind = row.find("a", href=True), row.select_one("td.views-field-title"), row.select_one("td.views-field-type")
        if a and title:
            link = urljoin(PSC, a["href"])
            items.append({"id": link, "source": "Kerala PSC", "type": clean(kind.get_text()) if kind else "Latest",
                          "title": clean(title.get_text(" ")), "link": link})
    return items


def parse_ssc(data):
    items = []
    for n in data["data"]:
        files = n.get("attachments") or []
        if files:
            link = SSC + "api/attachment/" + quote(files[0]["path"].replace("\\", "/"))
        else:
            link = n.get("redirectUrl") or SSC
        items.append({"id": n["id"], "source": "SSC", "type": "Notice", "title": clean(n["headline"]),
                      "link": link, "date": n["createdAt"]})
    return items


def fetch_psc():
    posts = parse_psc_notifications(get(PSC + "notifications").text)
    updates = [i for page in (0, 1) for i in parse_psc_latest(get(PSC + "latest", page=page).text)]
    if not posts or not updates:
        raise ValueError("no notices found, the page layout may have changed")
    return posts + updates


def fetch_ssc():
    items = parse_ssc(get(SSC_FEED, page=1, limit=30, contentType="notice-boards", key="createdAt", order="DESC",
                          isAttachment="true", language="english",
                          attributes="id,headline,examId,contentType,redirectUrl,startDate,endDate,language,createdAt").json())
    if not items:
        raise ValueError("the notice feed is empty")
    return items


def merge(old, current, now):
    """Current notices keep the date they were first seen; older ones stay up to KEEP_OLD."""
    dates = {i["id"]: i["date"] for i in old}
    current = {i["id"]: {**i, "date": i.get("date") or dates.get(i["id"], now)} for i in current}
    return list(current.values()) + [i for i in old if i["id"] not in current][:KEEP_OLD]


def main():
    saved = json.loads(FILE.read_text(encoding="utf-8")) if FILE.exists() else {"checked": {}, "items": []}
    now, items, failed = datetime.now(timezone.utc).isoformat(timespec="seconds"), [], 0
    sources = {"Kerala PSC": fetch_psc, "SSC": fetch_ssc}
    for name, fetch in sources.items():
        old = [i for i in saved["items"] if i["source"] == name]
        try:
            merged = merge(old, fetch(), now)
            saved["checked"][name] = now
            print(f"{name}: {len({i['id'] for i in merged} - {i['id'] for i in old})} new")
        except Exception as e:  # one site being down must not lose the other's notices
            merged, failed = old, failed + 1
            print(f"{name} failed: {e}", file=sys.stderr)
        items += merged
    items.sort(key=lambda i: i["date"][:19], reverse=True)
    FILE.write_text(json.dumps({"checked": saved["checked"], "items": items}, ensure_ascii=False, indent=1), encoding="utf-8")
    if failed == len(sources):
        sys.exit("Every source failed")


if __name__ == "__main__":
    main()
