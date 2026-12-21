# Inscription patient en trois étapes (navigateur).
import os, subprocess
from playwright.sync_api import sync_playwright
B=os.environ.get("BASE_URL","http://localhost:3100")
fails=[]
def ok(c,m):
    print(("OK  " if c else "KO  ")+m)
    if not c: fails.append(m)
def sql(q): return subprocess.run(["psql","-h","/tmp","-p","5433","-U","postgres","-d","hta","-Atc",q],capture_output=True,text=True).stdout.strip()
sql("delete from utilisateur where identifiant='etapes.test'")
with sync_playwright() as pw:
    br=pw.chromium.launch(); p=br.new_context(viewport={"width":390,"height":844}).new_page()
    p.goto(B+"/register"); p.wait_for_timeout(1500)
    ok(p.locator(".etapes-barre li").count()==3,"barre de progression à 3 étapes")
    ok(not p.locator("#prenom").is_hidden() and p.locator("#date_naissance").is_hidden(),"seule l'étape 1 est visible")
    p.click("text=Continuer"); p.wait_for_timeout(400)
    ok(p.locator("#prenom").is_visible(),"champ obligatoire vide : on reste à l'étape 1")
    p.fill("#prenom","Etape"); p.fill("#nom","Test"); p.fill("#identifiant","etapes.test"); p.fill("#mdp","MotDePasse1"); p.fill("#mdp2","Different12")
    p.click("text=Continuer"); p.wait_for_timeout(400); ok(p.locator("#prenom").is_visible(),"mots de passe différents : bloqué")
    p.fill("#mdp2","MotDePasse1"); p.click("text=Continuer"); p.wait_for_timeout(500)
    ok(p.locator("input[name=medecin_id]").first.is_visible() or p.locator(".choix").first.is_visible(),"étape 2 : choix du médecin")
    p.click("text=Continuer"); p.wait_for_timeout(400); ok(p.locator("#date_naissance").is_hidden(),"médecin non choisi : bloqué")
    p.locator(".choix").first.click(); p.click("text=Continuer"); p.wait_for_timeout(500)
    ok(p.locator("#date_naissance").is_visible(),"étape 3 visible")
    p.click("text=Retour"); p.wait_for_timeout(300); ok(p.locator(".choix").first.is_visible(),"retour à l'étape 2")
    p.click("text=Continuer"); p.wait_for_timeout(300)
    p.fill("#antecedents","Aucun"); p.locator("label.case").click(); p.click("button:has-text('Créer mon compte')"); p.wait_for_timeout(3000)
    ok("/patient" in p.url,"compte créé et connecté : "+p.url)
    ok(sql("select antecedents from patient p join utilisateur u on u.id=p.utilisateur_id where identifiant='etapes.test'")=="Aucun","données enregistrées")
    br.close()
print("ECHECS:",fails or "aucun")
