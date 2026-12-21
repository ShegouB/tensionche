# Modification du profil : identité, dossier médical, mot de passe, pour chaque rôle.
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
def sub(p,sel): p.locator(sel).click(); p.wait_for_timeout(1800)
sql("delete from connexion_tentative")
with sync_playwright() as pw:
    br=pw.chromium.launch(); p=br.new_page(); login(p,"patient.stable"); p.goto(B+"/patient/profil"); p.wait_for_timeout(1000)
    p.fill("#prenom","Koffi-Modifié"); sub(p,"form:has(#prenom) button[type=submit]")
    ok("mis à jour" in p.inner_text("body") and sql("select prenom from utilisateur where identifiant='patient.stable'")=="Koffi-Modifié","identité modifiée")
    p.fill("#prenom",""); p.evaluate("document.querySelector('#prenom').removeAttribute('required')"); sub(p,"form:has(#prenom) button[type=submit]")
    ok("Renseignez votre prénom" in p.inner_text("body"),"prénom vide refusé")
    p.fill("#date_naissance","1970-05-12"); p.fill("#antecedents","Diabète de type 2"); p.fill("#traitements","Metformine"); sub(p,"form:has(#date_naissance) button[type=submit]")
    ok(sql("select to_char(date_naissance,'YYYY-MM-DD')||'|'||antecedents||'|'||traitements from patient p join utilisateur u on u.id=p.utilisateur_id where identifiant='patient.stable'")=="1970-05-12|Diabète de type 2|Metformine","dossier complété et enregistré")
    p.goto(B+"/patient/profil"); ok(p.input_value("#antecedents")=="Diabète de type 2","valeurs préremplies au retour")
    p.evaluate("document.querySelector('#date_naissance').removeAttribute('max')"); p.fill("#date_naissance","2999-01-01"); sub(p,"form:has(#date_naissance) button[type=submit]"); ok("invalide" in p.inner_text("body"),"date future refusée")
    # mot de passe
    p.fill("#mdp_actuel","faux"); p.fill("#mdp_nouveau","Nouveau2026!"); p.fill("#mdp_confirmation","Nouveau2026!"); sub(p,"form:has(#mdp_actuel) button[type=submit]")
    ok("actuel est incorrect" in p.inner_text("body"),"mauvais mot de passe actuel refusé")
    p.fill("#mdp_actuel","Demo1234!"); p.fill("#mdp_nouveau","Nouveau2026!"); p.fill("#mdp_confirmation","Autre2026!!"); sub(p,"form:has(#mdp_actuel) button[type=submit]")
    ok("pas identiques" in p.inner_text("body"),"confirmation différente refusée")
    p.fill("#mdp_actuel","Demo1234!"); p.fill("#mdp_nouveau","Nouveau2026!"); p.fill("#mdp_confirmation","Nouveau2026!"); sub(p,"form:has(#mdp_actuel) button[type=submit]")
    ok("Mot de passe modifié" in p.inner_text("body"),"mot de passe changé")
    q=br.new_page(); login(q,"patient.stable","Nouveau2026!"); ok("/patient" in q.url,"connexion avec le nouveau mot de passe")
    # autres rôles
    for u,pg in [("medecin.demo","/medecin/profil")]:
        m=br.new_page(); login(m,u); m.goto(B+pg); m.wait_for_timeout(800); m.fill("#nom","Démo-Modifié"); sub(m,"form:has(#prenom) button[type=submit]")
        ok("mis à jour" in m.inner_text("body"),"médecin : nom modifié")
    c=br.new_page(); login(c,"coord.test","Coord1234!"); c.goto(B+"/coordination/profil"); ok(c.locator("#mdp_actuel").count()==1,"coordinateur : formulaires présents")
    a=br.new_page(); login(a,"admin.test","Admin-Test-123456"); a.goto(B+"/admin/profil"); ok(a.locator("#prenom").count()==1,"admin : formulaires présents")
    br.close()
print("ECHECS:",fails or "aucun")
