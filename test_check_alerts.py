"""Run: python test_check_alerts.py"""
from check_alerts import merge, parse_psc_latest, parse_psc_notifications, parse_psc_posts, parse_ssc, parse_upsc_adverts, parse_upsc_exams

row = ('<table><tbody><tr><td class="views-field-title"><a href="/g-1">GAZETTE DATE 16/12/2026</a></td>'
       '<td><a href="/g-1">CAT.NO.1</a></td><td>20-01-2027</td></tr></tbody></table>')
n = parse_psc_notifications(row)[0]
assert n["link"] == "https://www.keralapsc.gov.in/g-1" and n["date"].startswith("2026-12-16")
assert n["title"] == "GAZETTE DATE 16/12/2026 (CAT.NO.1), last date 20-01-2027" and n["last"] == "2027-01-20" and n["hiring"]
page = '<a href="/x.pdf">Help</a><a href="http://www.keralapsc.gov.in/n-1.pdf">Clerk - Police (Cat.No.1/2026)</a>'
p, = parse_psc_posts(page, n)
assert (p["title"], p["link"], p["last"], p["type"]) == ("Clerk - Police (Cat.No.1/2026)", "https://www.keralapsc.gov.in/n-1.pdf", "2027-01-20", "Post")
assert parse_psc_posts("", n) == [n]

row = ('<table><tbody><tr><td class="views-field-type">Ranked List</td><td class="views-field-title">CLERK &amp; PEON</td>'
       '<td><a href="/a%20b.pdf">Download</a></td></tr></tbody></table>')
u = parse_psc_latest(row)[0]
assert (u["type"], u["title"], u["link"]) == ("Ranked List", "CLERK & PEON", "https://www.keralapsc.gov.in/a%20b.pdf")

s = parse_ssc({"data": [{"id": "x", "headline": "\u200bA &amp; B", "createdAt": "2026-12-28T12:30:53.821Z", "redirectUrl": "",
                         "attachments": [{"path": "uploads\\Notice Boards\\f.pdf"}]}]})[0]
assert s["title"] == "A & B" and s["link"] == "https://ssc.gov.in/api/attachment/uploads/Notice%20Boards/f.pdf"

hiring = lambda title: "hiring" in parse_ssc({"data": [{"id": "x", "headline": title, "createdAt": "2026-12-28", "attachments": []}]})[0]
assert all(map(hiring, ["Notice of Combined Graduate Level Examination, 2026", "Notice for Phase-XIV/2026/Selection Posts", "NOTIFICATION FOR RECRUITMENT OF ENROLLED PERSONS IN THE INDIAN COAST GUARD"]))
assert not any(map(hiring, ["Notice of Grade 'C' Stenographers Limited Departmental Competitive Examination, 2026", "Corrigendum to the Notice of Junior Engineer Examination, 2026",
                            "Important Notice - Schedule of Examinations", "Junior Engineer Examination, 2026: Uploading of Tentative Answer Keys", "Notice for the Mock Test"]))

row = lambda name, last: f'<tr><td><a href="/active-examinations/x/">{name}</a></td><td>04/2027</td><td>11 Apr 2027</td><td>{last}</td></tr>'
e, = parse_upsc_exams(row("CDS (I), 2027", "24 Dec 2026, 06:00 PM") + row("Civil Services (Main), 2026", "NA") + row("CBI (DSP) LDCE, 2027", "5 Jan 2027, 06:00 PM"))
assert (e["title"], e["last"], e["link"]) == ("CDS (I), 2027, exam on 11 Apr 2027", "2026-12-24", "https://www.upsc.gov.in/active-examinations/x/")
v, = parse_upsc_adverts("<tr><td>Advertisement No. - 16 - 2026</td><td>24/12/2026</td><td>797 KB</td></tr>")
assert v["date"].startswith("2026-12-24") and v["hiring"]

old = [{"id": "a", "date": "1"}, {"id": "gone", "date": "0"}]
m = merge(old, [{"id": "b"}, {"id": "a"}, {"id": "a"}], "2")
assert [(i["id"], i["date"]) for i in m] == [("b", "2"), ("a", "1"), ("gone", "0")]
assert merge([{"id": "p", "type": "Post", "date": "0"}], [], "2") == []
assert len(merge([{"id": str(i), "date": "0"} for i in range(90)], [], "2")) == 50
# a site that fails twice still gets read; one that keeps failing raises
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread
import check_alerts

class Site(BaseHTTPRequestHandler):
    hits = 0
    def do_GET(self):
        Site.hits += 1
        self.send_response(200 if self.path == "/slow" and Site.hits == 3 else 503)
        self.send_header("Content-Length", "0")
        self.end_headers()
    def log_message(self, *args): pass

site = HTTPServer(("127.0.0.1", 0), Site)
Thread(target=site.serve_forever, daemon=True).start()
for scheme in ("https://", "http://"):
    adapter = check_alerts.web.get_adapter(scheme)
    adapter.max_retries = adapter.max_retries.new(backoff_factor=0)
base = f"http://127.0.0.1:{site.server_port}"
assert check_alerts.get(base + "/slow").status_code == 200 and Site.hits == 3
try:
    check_alerts.get(base + "/down")
    raise SystemExit("a dead site must raise")
except check_alerts.requests.HTTPError:
    assert Site.hits == 6
print("ok")
