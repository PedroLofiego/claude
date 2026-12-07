"""Gera public/export/Roteiro-Japao.pdf (formato celular) a partir de um JSON do roteiro.

Uso:  node scripts/dump-roteiro.mjs > roteiro.json
      python scripts/roteiro-pdf.py roteiro.json public/export/Roteiro-Japao.pdf
Sem códigos de reserva: o PDF é público, como o site.
"""
import json, sys, urllib.parse
import fitz

data = json.load(open(sys.argv[1], encoding="utf8"))
OUT = sys.argv[2]
W, H = 390, 844
M = 16
NAVY, WHITE, GREY, BLUE = (0.06, 0.09, 0.16), (1, 1, 1), (0.4, 0.44, 0.52), (0.08, 0.35, 0.75)
KIND = {"transp": ((0.2, 0.45, 0.8), "Ir"), "perna": ((0.15, 0.55, 0.35), "Passeio"), "comida": ((0.8, 0.45, 0.1), "Comer"),
        "klook": ((0.55, 0.25, 0.75), "Ingresso"), "comprar": ((0.8, 0.2, 0.25), "Comprar"), "livre": ((0.45, 0.45, 0.5), "Livre")}
FR, FB = "C:/Windows/Fonts/YuGothR.ttc", "C:/Windows/Fonts/YuGothB.ttc"
SYM = "C:/Windows/Fonts/seguisym.ttf"
fr, fb = fitz.Font(fontfile=FR), fitz.Font(fontfile=FB)
EMO = ["🗼", "🎎", "🐙", "✈️", "🛍️", "🧳", "🆓", "🎄", "🌇", "📸", "⛩️", "🏆", "💰", "🍵", "🚃", "🚄", "⭐", "✅", "⚠️", "🎁", "🛂", "🏬", "📱", "💳"]


def clean(t):
    for e in EMO:
        t = t.replace(e, "")
    return " ".join(t.replace("\u200d", "").replace("\ufe0f", "").split())


def wrap(t, size, width, font):
    out, cur = [], ""
    for w in t.split(" "):
        n = (cur + " " + w).strip()
        if font.text_length(n, size) <= width:
            cur = n
        else:
            if cur:
                out.append(cur)
            cur = w
    if cur:
        out.append(cur)
    return out


doc = fitz.open()
state = {"pg": None, "y": 0, "title": ""}
toc = []


def newpage(title=None):
    pg = doc.new_page(width=W, height=H)
    state["pg"], state["y"] = pg, M
    if title:
        state["title"] = title
    if state["title"]:
        pg.insert_text((M, 12), state["title"], fontsize=8, fontname="sr", fontfile=FR, color=GREY)
        state["y"] = 22
    return pg


def need(h):
    if state["y"] + h > H - M:
        newpage()


def text(t, size=11, bold=False, color=NAVY, x=M, width=None, lh=1.3, link=None):
    font, name, ff = (fb, "sb", FB) if bold else (fr, "sr", FR)
    lines = wrap(clean(t), size, (width or W - x - M), font)
    need(len(lines) * size * lh + 2)
    y0 = state["y"]
    for ln in lines:
        state["pg"].insert_text((x, state["y"] + size), ln, fontsize=size, fontname=name, fontfile=ff, color=color)
        state["y"] += size * lh
    if link:
        state["pg"].insert_link({"kind": fitz.LINK_URI, "from": fitz.Rect(x, y0, W - M, state["y"]), "uri": link})
    return lines


def gap(h=6):
    state["y"] += h


# ---------- capa ----------
pg = newpage()
pg.draw_rect(fitz.Rect(0, 0, W, 170), color=NAVY, fill=NAVY)
pg.insert_text((M, 60), "Japão 2026", fontsize=30, fontname="sb", fontfile=FB, color=WHITE)
pg.insert_text((M, 92), "Pedro & Gio · 09 a 22/12", fontsize=15, fontname="sr", fontfile=FR, color=(0.75, 0.85, 1))
pg.insert_text((M, 130), "Roteiro completo para usar SEM internet", fontsize=12, fontname="sb", fontfile=FB, color=WHITE)
pg.insert_text((M, 150), f"Atualizado em {data['updated']}", fontsize=10, fontname="sr", fontfile=FR, color=(0.75, 0.85, 1))
state["y"] = 190
text("Ingressos com QR: arquivo Ingressos-Japao.pdf (enviado por e-mail). Os links de mapa abrem o Google Maps quando houver internet.", 11, color=GREY)
gap(8)
text("Índice", 15, True)
idx_y = state["y"]
index_rows = []
for d in data["days"]:
    index_rows.append((d, state["y"]))
    text(f"Dia {d['n']} · {d['date']} · {d['title']}", 11)
gap(10)
text("Hotéis, emergência e regras estão no fim.", 10, color=GREY)

# ---------- dias ----------
for d in data["days"]:
    newpage(f"Dia {d['n']} · {d['date']}")
    toc.append((d["n"], doc.page_count - 1))
    pg = state["pg"]
    pg.draw_rect(fitz.Rect(0, 18, W, 86), color=NAVY, fill=NAVY)
    pg.insert_text((M, 44), f"Dia {d['n']} · {d['date']}", fontsize=12, fontname="sr", fontfile=FR, color=(0.75, 0.85, 1))
    state["y"] = 50
    text(d["title"], 15, True, WHITE)
    state["y"] = 94
    if d.get("sleep"):
        text("Dorme em: " + d["sleep"], 10, color=GREY)
    if d.get("tip"):
        gap(2)
        text("Dica: " + d["tip"], 10.5, color=(0.55, 0.3, 0.05))
    gap(6)
    for s in d["slots"]:
        col, lab = KIND.get(s["kind"], (GREY, ""))
        need(40)
        y0 = state["y"]
        pg = state["pg"]
        pg.insert_text((M, y0 + 11), s["time"], fontsize=11, fontname="sb", fontfile=FB, color=NAVY)
        pg.insert_text((M, y0 + 24), lab, fontsize=8, fontname="sr", fontfile=FR, color=col)
        text(s["what"], 10.5, x=M + 58)
        if s.get("map"):
            text("Abrir no mapa: " + s["map"], 9.5, color=BLUE, x=M + 58,
                 link="https://www.google.com/maps/search/?api=1&query=" + urllib.parse.quote(s["map"]))
        if state["pg"] is pg:
            pg.draw_line(fitz.Point(M + 52, y0 + 2), fitz.Point(M + 52, state["y"] - 2), color=col, width=2)
        gap(6)
    if d.get("rides"):
        gap(4)
        text("Trens e ônibus do dia", 12, True)
        for r in d["rides"]:
            price = f" · ¥{r['yen']:,}".replace(",", ".") if r["yen"] else ""
            text(f"{r['time']}  {r['from']} → {r['to']}", 10.5, True)
            text(f"{r['line']} · {r['duration']}{price} · {r['payLabel']}", 10, x=M + 10)
            if r.get("note"):
                text(r["note"], 9.5, color=GREY, x=M + 10)
            gap(3)

# ---------- anexos ----------
newpage("Hotéis")
toc.append(("hoteis", doc.page_count - 1))
text("Hotéis (mostre ao taxista)", 16, True)
gap(4)
for s in data["stays"]:
    text(s["name"], 12, True)
    if s.get("jp"):
        text(s["jp"], 12, True, color=(0.6, 0.1, 0.1))
    text(s["address"], 10.5)
    text(f"Tel.: {s['phone']} · {s['checkIn']} → {s['checkOut']}", 10, color=GREY)
    gap(8)

newpage("Emergência")
text("Emergência e regras", 16, True)
gap(4)
for line in data["emergency"]:
    text(line, 11)
    gap(3)
gap(8)
text("Lembretes", 14, True)
for c in data["checklist"]:
    text("• " + c, 10)
    gap(2)

# índice clicável
for (d, y), (_, pno) in zip(index_rows, toc[: len(index_rows)]):
    doc[0].insert_link({"kind": fitz.LINK_GOTO, "from": fitz.Rect(M, y, W - M, y + 14), "page": pno, "to": fitz.Point(0, 0)})
doc.set_toc([[1, "Capa", 1]] + [[1, f"Dia {n}", p + 1] for n, p in toc if isinstance(n, int)] + [[1, "Hotéis e emergência", toc[-1][1] + 1]])
doc.set_metadata({"title": "Roteiro Japão 2026 — Pedro & Gio"})
doc.subset_fonts()
doc.save(OUT, garbage=4, deflate=True)
print(doc.page_count, "páginas")
