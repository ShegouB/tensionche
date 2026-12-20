# Profil médical, coordinateur, limitation des tentatives, journal d'accès.
import os, subprocess
from playwright.sync_api import sync_playwright
B=os.environ.get("BASE_URL","http://localhost:3100"); CODE=os.environ.get("DOCTOR_INVITE_CODE","")
fails=[]
def ok(c,m):
    print(("OK  " if c else "KO  ")+m)
    if not c: fails.append(m)
def sql(q):
    return subprocess.run(["psql","-h","/tmp","-p","5433","-U","postgres","-d","hta","-Atc",q],capture_output=True,text=True).stdout.strip()
def login(p,u,mdp="Demo1234!"):
    p.goto(B+"/login"); p.fill("#identifiant",u); p.fill("#mdp",mdp)
    p.click("form:has(#mdp) button[type=submit]"); p.wait_for_timeout(1500)
def sub(p,sel): p.locator(sel).click(); p.wait_for_timeout(1800)
sql("delete from connexion_tentative; delete from journal_acces; delete from bilan")
with sync_playwright() as pw:
    br=pw.chromium.launch()
    # --- limitation des tentatives
    p=br.new_page()
    for i in range(5): login(p,"patient.stable","faux-mot-de-passe")
    login(p,"patient.stable")  # bon mot de passe mais bloqué
    ok("/login" in p.url and "Trop de tentatives" in p.inner_text("body"),"6e tentative bloquée même avec le bon mot de passe")
    sql("delete from connexion_tentative")
    login(p,"patient.stable"); ok("/patient" in p.url,"connexion possible après remise à zéro")
    # --- morphologie
    p.goto(B+"/patient/profil")
    p.fill("#poids","80"); p.fill("#taille","170"); sub(p,"form:has(#poids) button[type=submit]")
    ok("27,7" in p.inner_text("body"),"IMC calculé (80 kg, 170 cm = 27,7)")
    p.fill("#poids","5"); sub(p,"form:has(#poids) button[type=submit]")
    ok("Poids invalide" in p.inner_text("body"),"poids invalide refusé")
    # --- médecin : dossier, bilan, journal
    m=br.new_page(); login(m,"medecin.demo")
    pid=sql("select id from utilisateur where identifiant='patient.stable'")
    m.goto(B+f"/medecin/{pid}"); m.wait_for_timeout(1200)
    ok("IMC 27,7" in m.inner_text("body"),"médecin voit l'IMC")
    m.fill("#date_bilan","2026-12-01"); m.fill("#creatinine","85"); m.fill("#ldl","1,3")
    sub(m,"form:has(#date_bilan) button[type=submit]")
    ok("Bilan enregistré" in m.inner_text("body"),"bilan enregistré")
    ok(sql("select creatinine||'/'||ldl from bilan")=="85.0/1.30","valeurs du bilan en base")
    m.fill("#date_bilan","2026-12-01"); m.fill("#creatinine","99999"); sub(m,"form:has(#date_bilan) button[type=submit]")
    ok("hors limites" in m.inner_text("body"),"bilan hors limites refusé")
    m.fill("#date_bilan","2099-01-01"); m.fill("#creatinine","80"); sub(m,"form:has(#date_bilan) button[type=submit]")
    ok("Date du bilan invalide" in m.inner_text("body"),"date future refusée")
    ok(int(sql("select count(*) from journal_acces where action='consultation'"))>=1,"consultation journalisée")
    m.goto(B+f"/medecin/{pid}"); m.goto(B+f"/medecin/{pid}")
    ok(int(sql("select count(*) from journal_acces where action='consultation'"))==1,"consultations rapprochées dédoublonnées")
    m.goto(B+"/medecin/profil"); ok("Journal de mes accès" in m.inner_text("body"),"journal visible côté médecin")
    p.goto(B+"/patient/profil"); ok("a consulté le dossier" in p.inner_text("body"),"le patient voit qui a consulté son dossier")
    # --- coordinateur
    c=br.new_page(); c.goto(B+"/register/coordinateur"); c.wait_for_timeout(500)
    for k,v in [("prenom","Coco"),("nom","Coord"),("identifiant","coord.test"),("mdp","Coord1234!"),("mdp2","Coord1234!"),("code",CODE)]:
        c.fill("#"+k,v)
    sub(c,"form:has(#code) button[type=submit]")
    ok("/coordination" in c.url,"inscription coordinateur : "+c.url)
    t=c.inner_text("body"); ok("À relancer" in t and "Fatou" in t,"liste de coordination avec patient à relancer")
    ok("Hypertension artérielle" not in t and "mmHg" not in t,"aucune donnée clinique chez le coordinateur")
    c.goto(B+"/medecin"); ok("/coordination" in c.url,"coordinateur refusé sur l'espace médecin")
    c.goto(B+"/patient"); c.wait_for_timeout(1000); ok("/coordination" in c.url,"coordinateur refusé sur l'espace patient")
    c.goto(B+f"/medecin/{pid}"); ok("/coordination" in c.url,"coordinateur refusé sur un dossier")
    c.locator("input[name=note]").first.fill("appelée, rappelle demain"); sub(c,".relance-form >> nth=0 >> button")
    ok("Relance enregistrée" in c.inner_text("body"),"relance enregistrée")
    ok("appelée, rappelle demain" in c.inner_text("body"),"dernière relance affichée")
    ok(int(sql("select count(*) from relance_suivi"))==1,"relance en base")
    # patient/médecin refusés sur /coordination
    p.goto(B+"/coordination"); ok("/patient" in p.url,"patient refusé sur /coordination")
    m.goto(B+"/coordination"); ok("/medecin" in m.url,"médecin refusé sur /coordination")
    br.close()
print("ECHECS:",fails or "aucun")
