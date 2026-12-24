# Retours du Dr Didagbe : module « Vérifier ma tension », symptômes, historique 1 an, marqueurs de traitement.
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

def verif(p,s,d,lieu=None,alerte=False):
    p.fill("#v-sys",str(s)); p.fill("#v-dia",str(d))
    if lieu: p.locator(f"label.choix:has(input[value={lieu}])").click()
    if alerte and not p.locator("#v-alerte").is_checked(): p.locator("label[for=v-alerte]").click()
    p.click("button:has-text('Voir mon résultat')"); p.wait_for_timeout(300)
    return p.locator(".verif").inner_text()

with sync_playwright() as pw:
    br=pw.chromium.launch(); ctx=br.new_context(viewport={"width":390,"height":844}); p=ctx.new_page()
    p.goto(B+"/verifier"); p.wait_for_timeout(1500)
    t=verif(p,120,80); ok("obligatoire" in t.lower() and "où la mesure" in t, "lieu obligatoire")
    t=verif(p,120,120,"cabinet"); ok("inférieure à la systolique" in t, "diastole >= systole refusée")
    t=verif(p,185,95,"cabinet"); ok("Urgence" in t and "Consultez en urgence" in t, "185/95 cabinet = urgence")
    t=verif(p,138,88,"domicile"); ok("Hypertension suspectée" in t and "suivi sur 3 jours" in t, "138/88 domicile = HTA suspectée")
    t=verif(p,138,88,"cabinet"); ok("Tension élevée" in t, "138/88 cabinet = tension élevée")
    t=verif(p,118,75,"cabinet"); ok("Tension élevée" in t, "catégorie la plus grave (diastole 75)")
    t=verif(p,110,65,"cabinet"); ok("Non élevée" in t and "Tension normale" in t, "110/65 = non élevée")
    t=verif(p,110,65,"cabinet",alerte=True); ok("Urgence" in t and "signe d'alerte" in t, "signe d'alerte = urgence directe")
    ok(p.locator("text=Céphalées intenses").count()>0 and p.locator("text=Douleur thoracique").count()>0, "liste de symptômes en termes médicaux")
    # suivi 3 jours
    p.locator("label[for=v-alerte]").click()
    verif(p,138,88,"cabinet"); p.click("button:has-text('Démarrer un suivi')"); p.wait_for_timeout(300)
    ok("à domicile" in p.locator(".verif-info").inner_text(), "suivi refusé au cabinet")
    verif(p,138,88,"domicile"); p.click("button:has-text('Démarrer un suivi')"); p.wait_for_timeout(300)
    verif(p,132,82,"domicile"); p.click("button:has-text('Ajouter au suivi')"); p.wait_for_timeout(300)
    t=p.locator(".verif-suivi").inner_text(); ok("jour 1/3" in t and "135/85" in t and "provisoire" in t, "suivi : moyenne 135/85 provisoire")
    p.click("button:has-text('Enregistrer cette mesure')"); p.wait_for_timeout(300)
    ok("Mes mesures enregistrées" in p.locator(".verif").inner_text(), "mesure enregistrée sur l'appareil")
    # hors ligne
    p.reload(); p.wait_for_timeout(2500)
    ctx.set_offline(True)
    try:
        p.reload(); p.wait_for_timeout(1500)
        ok(p.locator("#v-sys").count()==1, "page utilisable hors ligne")
        t=verif(p,150,95,"cabinet"); ok("Hypertension suspectée" in t, "résultat hors ligne")
    except Exception as e:
        ok(False,"hors ligne: "+str(e)[:80])
    ctx.set_offline(False)
    # accueil : module + conditions
    p.goto(B+"/"); p.wait_for_timeout(800); ok(p.locator("#v-sys").count()==1, "module sur la page d'accueil")
    p.goto(B+"/verifier"); ok(p.locator(".conditions svg").count()==6 and "non transmissible" in p.locator("main").inner_text(), "conditions illustrées + définition")

    # patient : symptômes et garde diastole
    ctx2=br.new_context(viewport={"width":390,"height":844}); a=ctx2.new_page(); login(a,"patient.stable")
    a.goto(B+"/patient/saisie"); a.wait_for_timeout(1000)
    ok(a.locator("input[name=sympt]").count()==0, "liste des symptômes cachée au départ")
    a.fill("#systole","110"); a.fill("#diastole","120"); a.wait_for_timeout(200)
    ok(a.locator("#garde-tension").is_visible(), "message diastole >= systole affiché")
    a.evaluate("document.querySelector('form:has(#systole) button[type=submit]').click()"); a.wait_for_timeout(800)
    ok("/patient/saisie" in a.url and sql("select count(*) from mesure where systole=110 and diastole=120")=="0", "envoi bloqué")
    a.fill("#diastole","75"); a.locator("label[for=symptomes_oui]").click(); a.wait_for_timeout(200)
    ok(a.locator("input[name=sympt]").count()>=8, "liste affichée quand symptômes cochés")
    a.locator("label.case:has-text('Céphalées intenses')").click()
    a.evaluate("document.querySelector('form:has(#systole) button[type=submit]').click()"); a.wait_for_timeout(2000)
    s=sql("select symptomes||'|'||niveau||'|'||source from mesure where systole=110 and diastole=75 order by id desc limit 1")
    ok("Céphalées intenses" in s and "|rouge|manuelle" in s, "symptôme médical enregistré, alerte rouge : "+s)

    # médecin : changement de traitement
    ctx3=br.new_context(viewport={"width":1200,"height":900}); m=ctx3.new_page(); login(m,"medecin.demo")
    pid=sql("select id from utilisateur where identifiant='patient.stable'")
    sql(f"insert into mesure (patient_id,systole,diastole,niveau,mesure_le) select {pid},130,80,'vert',now()-interval '200 days' union all select {pid},128,78,'vert',now()-interval '100 days'")
    m.goto(B+f"/medecin/{pid}"); m.wait_for_timeout(1000)
    m.fill("#debut",(__import__('datetime').date.today()-__import__('datetime').timedelta(days=150)).isoformat()); m.fill("#description","Amlodipine 5 mg le matin")
    m.evaluate("document.querySelector('form.form-traitement button[type=submit]').click()"); m.wait_for_timeout(2000)
    ok(sql(f"select count(*) from traitement_changement where patient_id={pid}")=="1" and "Amlodipine" in sql(f"select traitements from patient where utilisateur_id={pid}"), "changement de traitement enregistré")
    m.goto(B+f"/medecin/{pid}?p=365"); m.wait_for_timeout(1000)
    ok(m.locator(".repere").count()==1, "marqueur sur la courbe 1 an (médecin)")
    m.locator(".repere circle").last.click(); m.wait_for_timeout(300)
    ok("Amlodipine 5 mg" in m.locator(".repere-info").inner_text(), "clic sur le point : traitement affiché")
    a.goto(B+"/patient?p=365"); a.wait_for_timeout(1200)
    ok(a.locator(".repere").count()==1, "marqueur sur la courbe 1 an (patient)")
    a.goto(B+"/patient/historique?p=365"); a.wait_for_timeout(1000)
    ok(a.locator(".courbe").count()==1 and "1 an" in a.locator(".periode").inner_text(), "historique 1 an avec courbe")
    a.goto(B+"/patient/profil"); ok(a.locator("button:has-text('bientôt disponible')").count()==1, "carte tensiomètre connecté")
print("ECHECS:", fails if fails else "aucun")
