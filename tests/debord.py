# Vérifie qu'aucune page ne déborde de l'écran à 390 px.
import os, sys
from playwright.sync_api import sync_playwright
B=os.environ.get("BASE_URL","http://localhost:3100")
PAGES={"patient.stable":["/patient","/patient/historique","/patient/conseils","/patient/profil","/notifications","/patient/saisie"],
 "medecin.demo":["/medecin","/medecin/alertes","/medecin/conseils","/medecin/profil","/notifications","DOSSIER"],
 "ADMIN":["/admin","/admin/profil"],"coord.test":["/coordination","/coordination/profil"]}
JS="""()=>{const W=document.documentElement.clientWidth;const o=[];
document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>W+1&&!e.closest('.defil')&&getComputedStyle(e).position!=='fixed'){o.push(e.tagName+'.'+(e.className&&e.className.baseVal===undefined?String(e.className).slice(0,40):'')+' '+Math.round(r.right))}});
return {sw:document.documentElement.scrollWidth,W,o:o.slice(0,6)}}"""
bad=0
with sync_playwright() as pw:
    br=pw.chromium.launch()
    for u,pages in PAGES.items():
        ctx=br.new_context(viewport={"width":390,"height":844}); p=ctx.new_page()
        ident,mdp=(u,"Demo1234!")
        if u=="ADMIN": ident,mdp="admin.test","Admin-Test-123456"
        if u=="coord.test": mdp="Coord1234!"
        p.goto(B+"/login"); p.fill("#identifiant",ident); p.fill("#mdp",mdp); p.click("form:has(#mdp) button[type=submit]"); p.wait_for_timeout(1800)
        for pg in pages:
            if pg=="DOSSIER":
                p.goto(B+"/medecin"); p.wait_for_timeout(800)
                pg=p.locator("a[href^='/medecin/']:not([href*='alertes']):not([href*='conseils']):not([href*='profil'])").first.get_attribute("href")
            p.goto(B+pg); p.wait_for_timeout(1500)
            r=p.evaluate(JS); ko=r["sw"]>r["W"]+1
            bad+=ko; print(("KO  " if ko else "OK  ")+f"{ident} {pg} scrollWidth={r['sw']}/{r['W']}", r["o"] if ko else "")
        ctx.close()
    br.close()
print("DEBORDEMENTS:",bad or "aucun"); sys.exit(1 if bad else 0)
