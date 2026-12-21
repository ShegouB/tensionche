# Rôle administrateur : création, accès, désactivation, changement de médecin.
import os, subprocess
from playwright.sync_api import sync_playwright
B=os.environ.get("BASE_URL","http://localhost:3100")
fails=[]
def ok(c,m):
    print(("OK  " if c else "KO  ")+m)
    if not c: fails.append(m)
def sql(q): return subprocess.run(["psql","-h","/tmp","-p","5433","-U","postgres","-d","hta","-Atc",q],capture_output=True,text=True).stdout.strip()
def login(p,u,mdp="Demo1234!"):
    p.goto(B+"/login"); p.fill("#identifiant",u); p.fill("#mdp",mdp); p.click("form:has(#mdp) button[type=submit]"); p.wait_for_timeout(1500)
sql("delete from connexion_tentative")
r=subprocess.run(["node","scripts/creer-admin.js","admin.test","Admin-Test-123456","Ada","Min"],capture_output=True,text=True)
ok("créé" in r.stdout or "existe" in r.stderr,"création admin par script")
r=subprocess.run(["node","scripts/creer-admin.js","x","court"],capture_output=True,text=True); ok(r.returncode==1,"mot de passe court refusé")
with sync_playwright() as pw:
    br=pw.chromium.launch(); a=br.new_page(); login(a,"admin.test","Admin-Test-123456")
    ok("/admin" in a.url,"admin arrive sur /admin")
    t=a.inner_text("body"); ok("Administration" in t and "patients actifs" in t,"tableau de bord")
    ok("mmHg" not in t and "Hypertension" not in t,"aucune donnée de santé")
    for u in ["/medecin","/patient","/coordination"]:
        a.goto(B+u); a.wait_for_timeout(900); ok("/admin" in a.url,"admin refusé sur "+u)
    # désactiver patient.oubli
    a.goto(B+"/admin"); a.locator("tr:has-text('patient.oubli') button").click(); a.wait_for_timeout(1800)
    ok("Compte désactivé" in a.inner_text("body"),"compte désactivé")
    p=br.new_page(); login(p,"patient.oubli"); ok("/login" in p.url and "désactivé" in p.inner_text("body"),"connexion refusée au compte désactivé")
    # session existante coupée
    q=br.new_page(); login(q,"patient.eleve"); ok("/patient" in q.url,"patient.eleve connecté")
    a.goto(B+"/admin"); a.locator("tr:has-text('patient.eleve') button").click(); a.wait_for_timeout(1800)
    q.goto(B+"/patient"); q.wait_for_timeout(1000); ok("/login" in q.url,"session ouverte coupée après désactivation")
    for u in ["patient.oubli","patient.eleve"]:
        a.goto(B+"/admin"); a.locator(f"tr:has-text('{u}') button").click(); a.wait_for_timeout(1500)
    login(p,"patient.oubli"); ok("/patient" in p.url,"réactivation : connexion possible")
    # changement de médecin
    sql("insert into utilisateur (role,identifiant,mdp_hash,prenom,nom) select 'medecin','medecin.deux',mdp_hash,'Bob','Second' from utilisateur where identifiant='medecin.demo' on conflict do nothing")
    a.goto(B+"/admin"); a.wait_for_timeout(800)
    a.locator("section:has(select) tr:has-text('Fatou') select").select_option(label="Dr Bob Second"); a.locator("section:has(select) tr:has-text('Fatou') button").click(); a.wait_for_timeout(1800)
    ok(sql("select m.identifiant from patient p join utilisateur u on u.id=p.utilisateur_id join utilisateur m on m.id=p.medecin_id where u.prenom='Fatou'")=="medecin.deux","médecin référent changé")
    ok(int(sql("select count(*) from journal_acces where action in ('compte_desactive','compte_active','medecin_change')"))>=3,"actions admin journalisées")
    br.close()
print("ECHECS:",fails or "aucun")
