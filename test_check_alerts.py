"""Run: python test_check_alerts.py"""
from check_alerts import merge, parse_psc_latest, parse_psc_notifications, parse_ssc

row = ('<table><tbody><tr><td class="views-field-title"><a href="/g-1">GAZETTE DATE 16/12/2026</a></td>'
       '<td><a href="/g-1">CAT.NO.1</a></td><td>20-01-2027</td></tr></tbody></table>')
n = parse_psc_notifications(row)[0]
assert n["link"] == "https://www.keralapsc.gov.in/g-1" and n["date"].startswith("2026-12-16")
assert n["title"] == "GAZETTE DATE 16/12/2026 (CAT.NO.1), last date 20-01-2027"

row = ('<table><tbody><tr><td class="views-field-type">Ranked List</td><td class="views-field-title">CLERK &amp; PEON</td>'
       '<td><a href="/a%20b.pdf">Download</a></td></tr></tbody></table>')
u = parse_psc_latest(row)[0]
assert (u["type"], u["title"], u["link"]) == ("Ranked List", "CLERK & PEON", "https://www.keralapsc.gov.in/a%20b.pdf")

s = parse_ssc({"data": [{"id": "x", "headline": "\u200bA &amp; B", "createdAt": "2026-12-28T12:30:53.821Z", "redirectUrl": "",
                         "attachments": [{"path": "uploads\\Notice Boards\\f.pdf"}]}]})[0]
assert s["title"] == "A & B" and s["link"] == "https://ssc.gov.in/api/attachment/uploads/Notice%20Boards/f.pdf"

old = [{"id": "a", "date": "1"}, {"id": "gone", "date": "0"}]
m = merge(old, [{"id": "b"}, {"id": "a"}, {"id": "a"}], "2")
assert [(i["id"], i["date"]) for i in m] == [("b", "2"), ("a", "1"), ("gone", "0")]
assert len(merge([{"id": str(i), "date": "0"} for i in range(90)], [], "2")) == 50
print("ok")
