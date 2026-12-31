"""Save new jobs and other notices from Kerala PSC, SSC and UPSC to alerts.json for the study app."""
import html
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import quote, urljoin

import requests
from bs4 import BeautifulSoup
from requests.adapters import HTTPAdapter
from urllib3.util import Retry

FILE = Path(__file__).with_name("alerts.json")
PSC = "https://www.keralapsc.gov.in/"
SSC = "https://ssc.gov.in/"
UPSC = "https://www.upsc.gov.in/"
# ssc.gov.in builds its page with JavaScript, so read the feed its own notice board uses.
SSC_FEED = SSC + "api/general-website/portal/records"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"}
# SSC puts hiring and exam news on one board, so tell them apart by the headline. Departmental exams are only for people already in service.
SSC_HIRING = re.compile(r"^(important )?notice (of|for) .*(exam|selection post)|notification for recruitment|^recruitment (of|to)", re.I)
NOT_FOR_ALL = re.compile(r"departmental|LDCE|mock test|preference form|cancel|scribe|section officers", re.I)
KEEP_OLD = 50  # notices kept per source after they leave the site's first pages
# The sites sometimes refuse GitHub's computers for a moment, so try again twice before giving up.
web = requests.Session()
for scheme in ("https://", "http://"):
    web.mount(scheme, HTTPAdapter(max_retries=Retry(total=2, backoff_factor=5, status_forcelist=[403, 429, 500, 502, 503, 504],
                                                    raise_on_status=False, respect_retry_after_header=False)))


def get(url, **params):
    r = web.get(url, params=params, headers=HEADERS, timeout=40)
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
            item = {"id": link, "source": "Kerala PSC", "type": "Notification", "hiring": True,
                    "title": f"{cells[0]} ({cells[1]}), last date {cells[2]}", "link": link}
            if m := re.search(r"(\d\d)/(\d\d)/(\d{4})", cells[0]):
                item["date"] = f"{m[3]}-{m[2]}-{m[1]}T00:00:00+05:30"
            if m := re.search(r"(\d\d)-(\d\d)-(\d{4})", cells[2]):
                item["last"] = f"{m[3]}-{m[2]}-{m[1]}"
            items.append(item)
    return items


def parse_psc_posts(page, gazette):
    """Each post in one gazette, with its own PDF. If none can be read, the gazette itself."""
    posts = {}
    for a in BeautifulSoup(page, "html.parser").find_all("a", href=re.compile(r"\.pdf", re.I)):
        title = clean(a.get_text(" "))
        if re.search(r"cat\.? ?no", title, re.I):
            link = urljoin(PSC, a["href"]).replace("http://", "https://")
            posts[link] = {**gazette, "id": link, "type": "Post", "title": title, "link": link}
    return list(posts.values()) or [gazette]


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
        title = clean(n["headline"])
        item = {"id": n["id"], "source": "SSC", "type": "Notice", "title": title, "link": link, "date": n["createdAt"]}
        if SSC_HIRING.search(title) and not NOT_FOR_ALL.search(title):
            item["hiring"] = True
        items.append(item)
    return items


def parse_upsc_exams(page):
    """Exams with a last date to apply."""
    items = []
    for row in BeautifulSoup(page, "html.parser").select("tr"):
        cells, a = [clean(td.get_text(" ")) for td in row.find_all("td")], row.find("a", href=True)
        last = re.match(r"\d{1,2} \w{3} \d{4}", cells[3]) if len(cells) > 3 else None
        if a and last and not NOT_FOR_ALL.search(cells[0]):
            link = urljoin(UPSC, a["href"])
            items.append({"id": link, "source": "UPSC", "type": "Exam", "hiring": True, "title": f"{cells[0]}, exam on {cells[2]}",
                          "link": link, "last": datetime.strptime(last[0], "%d %b %Y").strftime("%Y-%m-%d")})
    return items


def parse_upsc_adverts(page):
    """Direct recruitment. The posts and the last date are only inside the PDF."""
    items = []
    for row in BeautifulSoup(page, "html.parser").select("tr"):
        cells = [clean(td.get_text(" ")) for td in row.find_all("td")]
        if len(cells) > 1 and (m := re.fullmatch(r"(\d\d)/(\d\d)/(\d{4})", cells[1])):
            items.append({"id": "upsc " + cells[0], "source": "UPSC", "type": "Direct recruitment", "hiring": True, "title": f"{cells[0]}: posts in Central departments",
                          "link": UPSC + "advertisements/", "date": f"{m[3]}-{m[2]}-{m[1]}T00:00:00+05:30"})
    return items


def fetch_psc():
    today = (datetime.now(timezone.utc) + timedelta(hours=5, minutes=30)).strftime("%Y-%m-%d")
    posts = []
    for g in parse_psc_notifications(get(PSC + "notifications").text):
        posts += parse_psc_posts(get(g["link"]).text, g) if g.get("last", "") >= today else [g]
    updates = [i for page in (0, 1) for i in parse_psc_latest(get(PSC + "latest", page=page).text)]
    if not posts or not updates:
        raise ValueError("no notices found, the page layout may have changed")
    return posts + updates


def fetch_ssc():
    items = parse_ssc(get(SSC_FEED, page=1, limit=50, contentType="notice-boards", key="createdAt", order="DESC",
                          isAttachment="true", language="english",
                          attributes="id,headline,examId,contentType,redirectUrl,startDate,endDate,language,createdAt").json())
    if not items:
        raise ValueError("the notice feed is empty")
    return items


def fetch_upsc():
    exams, adverts = parse_upsc_exams(get(UPSC + "active-examinations/").text), parse_upsc_adverts(get(UPSC + "advertisements/").text)
    if not exams and not adverts:
        raise ValueError("no exams or advertisements found, the page layout may have changed")
    return exams + adverts


def merge(old, current, now):
    """Current notices keep the date they were first seen; older ones stay up to KEEP_OLD. Posts go when their gazette closes."""
    dates = {i["id"]: i["date"] for i in old}
    current = {i["id"]: {**i, "date": i.get("date") or dates.get(i["id"], now)} for i in current}
    return list(current.values()) + [i for i in old if i["id"] not in current and i.get("type") != "Post"][:KEEP_OLD]


def main():
    saved = json.loads(FILE.read_text(encoding="utf-8")) if FILE.exists() else {"checked": {}, "items": []}
    now, items, failed = datetime.now(timezone.utc).isoformat(timespec="seconds"), [], 0
    sources = {"Kerala PSC": fetch_psc, "SSC": fetch_ssc, "UPSC": fetch_upsc}
    for name, fetch in sources.items():
        old = [i for i in saved["items"] if i["source"] == name]
        try:
            merged = merge(old, fetch(), now)
            saved["checked"][name] = now
            print(f"{name}: {len({i['id'] for i in merged} - {i['id'] for i in old})} new")
        except Exception as e:  # one site being down must not lose the other's notices
            merged, failed = old, failed + 1
            print(f"::warning title={name} could not be checked::{type(e).__name__}: {clean(str(e))}")  # GitHub shows this on the run's page
        items += merged
    items.sort(key=lambda i: i["date"][:19], reverse=True)
    FILE.write_text(json.dumps({"checked": saved["checked"], "items": items}, ensure_ascii=False, indent=1), encoding="utf-8")
    if failed == len(sources):
        sys.exit("Every source failed")


if __name__ == "__main__":
    main()
