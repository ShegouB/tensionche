import os, subprocess, json, urllib.request, datetime
DEMAIN=(datetime.datetime.now(datetime.timezone.utc).date()+datetime.timedelta(days=1)).isoformat()
from playwright.sync_api import sync_playwright
B=os.environ.get("BASE_URL","http://localhost:3100"); SEC="secret-de-test-0123456789"
fails=[]
def ok(c,m):
    print(("OK  " if c else "KO  ")+m)
    if not c: fails.append(m)
def sql(q):
    return subprocess.run(["psql","-h","/tmp","-p","5433","-U","postgres","-d",os.environ.get("DBNAME","hta"),"-Atc",q],capture_output=True,text=True).stdout.strip()
def run(now=None, tok=SEC):
    u=B+"/api/rappels"+(f"?now={now}" if now else "")
    r=urllib.request.Request(u,method="POST",headers={"Authorization":"Bearer "+tok})
    return json.loads(urllib.request.urlopen(r).read())
def login(p,u):
    p.goto(B+"/login"); p.fill("#identifiant",u); p.fill("#mdp","Demo1234!")
    p.click("form:has(#mdp) button[type=submit]"); p.wait_for_timeout(2500)
with sync_playwright() as pw:
    br=pw.chromium.launch(); 
    c=br.new_context(viewport={"width":390,"height":800}); p=c.new_page()
    errs=[]; p.on("pageerror",lambda e:errs.append(str(e)))
    login(p,"patient.oubli"); p.goto(B+"/patient/profil"); p.wait_for_timeout(1500)
    ok(p.locator("#telephone").count()==1,"formulaire rappels présent")
    ok(p.locator(".barre-haut .cloche").count()==1,"cloche mobile présente")
    p.screenshot(path="/tmp/profil.png",full_page=True)
    def envoyer(tel,m,s,consent=True,canal="whatsapp"):
        p.goto(B+"/patient/profil"); p.wait_for_timeout(1500)
        p.click(f"label:has(input[name=canal][value={canal}]) span")
        p.fill("#telephone",tel); p.fill("#heure_matin",m); p.fill("#heure_soir",s)
        cb=p.locator("input[name=consentement_rappels]")
        cb.evaluate("(e,v)=>{ if (e.checked!==v) e.click(); }", consent)
        p.locator("form:has(#telephone) button[type=submit]").evaluate("e=>e.click()"); p.wait_for_timeout(2000)
        return p.inner_text("body")
    t=envoyer("abc","08:00","20:00"); ok("téléphone" in t.lower() or "numéro" in t.lower(),"téléphone invalide refusé")
    t=envoyer("0197000000","20:00","08:00"); ok("avant" in t.lower() or "matin" in t.lower(),"matin>=soir refusé")
    t=envoyer("0197000000","08:00","20:00",consent=False); ok("cochez" in t.lower(),"sans consentement refusé")
    t=envoyer("0197000000","08:00","20:00")
    r=sql("select telephone||'|'||canal_rappel from patient p join utilisateur u on u.id=p.utilisateur_id where u.identifiant='patient.oubli'")
    ok(r=="+2290197000000|whatsapp","enregistré et normalisé: "+r)
    sql("delete from rappel_envoi")
    a=run(DEMAIN+"T07:00:00Z")  # 08:00 Benin
    ok(a["envoyes"]+a["simules"]>=1,"rappel du matin envoyé/simulé: "+json.dumps(a))
    b=run(DEMAIN+"T07:05:00Z"); ok(b["envoyes"]+b["simules"]==0,"pas de doublon")
    c2=run(DEMAIN+"T10:30:00Z"); ok(c2["envoyes"]+c2["simules"]>=1,"relance +3h")
    n=sql("select count(*) from rappel_envoi")
    ok(int(n)>=2,"journal rappel_envoi: "+n)
    # saisie par un patient -> notif médecin
    p2=c.new_page(); login(p2,"patient.stable"); p2.goto(B+"/patient/saisie")
    p2.fill("#systole","190"); p2.fill("#diastole","115")
    p2.locator("form:has(#systole) button[type=submit]").click(); p2.wait_for_timeout(3000)
    nb=sql("select count(*) from notification n join utilisateur u on u.id=n.utilisateur_id where u.identifiant='medecin.demo' and type='alerte'")
    ok(int(nb)>=1,"notification alerte médecin: "+nb)
    m=br.new_context(viewport={"width":1300,"height":800}); pm=m.new_page(); login(pm,"medecin.demo")
    pm.goto(B+"/notifications"); ok("alerte" in pm.inner_text("body").lower() or "tension" in pm.inner_text("body").lower(),"page notifications médecin")
    pm.screenshot(path="/tmp/notifs.png")
    pm.goto(B+"/medecin")
    nl=sql("select count(*) from notification n join utilisateur u on u.id=n.utilisateur_id where u.identifiant='medecin.demo' and not lue")
    ok(nl=="0","notifications lues après visite: "+nl)
    ok(not errs,"aucune erreur JS "+str(errs))
    br.close()
print("ECHECS:",fails or "aucun")
