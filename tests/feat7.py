# Suivi démarré/arrêté par le médecin + rappels « façon Duolingo » (4 par jour, jour raté, séries, arrêt dès la mesure).
# Demande RAPPELS_SIMULATION_HEURE=1 et CRON_SECRET=secret-de-test-0123456789 côté serveur de test.
import os, subprocess, json, urllib.request, datetime
from playwright.sync_api import sync_playwright
B=os.environ.get("BASE_URL","http://localhost:3100"); SEC="secret-de-test-0123456789"
fails=[]
def ok(c,m):
    print(("OK  " if c else "KO  ")+m)
    if not c: fails.append(m)
def sql(q): return subprocess.run(["psql","-h","/tmp","-p","5433","-U","postgres","-d","hta","-Atc",q],capture_output=True,text=True).stdout.strip()
def run(now):
    r=urllib.request.Request(B+"/api/rappels?now="+now,method="POST",headers={"Authorization":"Bearer "+SEC})
    return json.loads(urllib.request.urlopen(r).read())
def login(p,u,mdp="Demo1234!"):
    p.goto(B+"/login"); p.fill("#identifiant",u); p.fill("#mdp",mdp); p.click("form:has(#mdp) button[type=submit]"); p.wait_for_timeout(1500)
sql("delete from connexion_tentative")
D=datetime.datetime.utcnow().date()
def t(jours,h): return (datetime.datetime.combine(D,datetime.time(h))+datetime.timedelta(days=jours)).strftime("%Y-%m-%dT%H:00:00Z")  # heures UTC ; Bénin = UTC+1
def n_rappels(pid,jours=None):
    q=f"select count(*) from rappel_envoi where patient_id={pid} and creneau='jour'"
    if jours is not None: q+=f" and jour='{(D+datetime.timedelta(days=jours)).isoformat()}'"
    return int(sql(q))
with sync_playwright() as pw:
    br=pw.chromium.launch()
    # --- un patient qui vient de s'inscrire
    c=br.new_context(viewport={"width":390,"height":844}); p=c.new_page()
    p.goto(B+"/register"); p.wait_for_timeout(800)
    p.fill("#prenom","Nouvel"); p.fill("#nom","Inscrit"); p.fill("#identifiant","nouvel.inscrit"); p.fill("#email","nouvel@test.org")
    p.fill("#mdp","motdepasse1"); p.fill("#mdp2","motdepasse1")
    p.evaluate("""()=>{const s=document.querySelector('input[name=medecin_id]'); if(s) s.click();}""")
    p.evaluate("document.querySelectorAll('input[name=medecin_id]')[0].checked=true")
    p.evaluate("document.querySelector('input[name=consentement]').checked=true")
    p.evaluate("document.querySelector('form:has(#mdp2)').requestSubmit()"); p.wait_for_timeout(2500)
    pid=sql("select id from utilisateur where identifiant='nouvel.inscrit'")
    ok(pid!="" and sql(f"select email from utilisateur where id={pid}")=="nouvel@test.org","inscription avec e-mail")
    ok(sql(f"select suivi_debut is null from patient where utilisateur_id={pid}")=="t","nouveau compte : suivi non démarré")
    ok("En attente du démarrage de votre suivi" in p.inner_text("body"),"patient informé : en attente de suivi")
    run(t(1,7)); run(t(1,19))
    ok(n_rappels(pid)==0,"aucun rappel avant le démarrage du suivi")
    # --- médecin
    m=br.new_context(viewport={"width":1200,"height":900}); pm=m.new_page(); login(pm,"medecin.demo")
    pm.goto(B+"/medecin"); pm.wait_for_timeout(1000)
    txt=pm.inner_text("body")
    ok("À mettre en suivi" in txt and "Nouvel Inscrit" in txt,"liste : à mettre en suivi")
    row=pm.locator(f".attente-liste li:has-text('Nouvel Inscrit')")
    ok(row.count()==1,"ligne du patient en attente")
    # le coordinateur ne le voit pas « à relancer »
    sql("delete from connexion_tentative")
    pc=br.new_context().new_page(); login(pc,"coord.test","Coord1234!"); pc.goto(B+"/coordination"); pc.wait_for_timeout(1000)
    ok("Nouvel Inscrit" not in pc.inner_text("body"),"coordination : pas de faux « à relancer »")
    # démarrer
    row.locator("button").evaluate("e=>e.click()"); pm.wait_for_timeout(2500)
    ok(sql(f"select suivi_debut is not null and suivi_fin is null from patient where utilisateur_id={pid}")=="t","suivi démarré")
    ok(sql(f"select count(*) from notification where utilisateur_id={pid} and type='suivi'")=="1","patient notifié du démarrage")
    # --- rappels : série et ton
    sql(f"insert into mesure (patient_id,systole,diastole,niveau,mesure_le) values ({pid},125,78,'vert',now())")  # mesure du jour D : série = 1 le lendemain
    sql("update utilisateur set email='nouvel@test.org' where id="+pid)
    a=run(t(1,7))  # 08:00 Bénin, jour D+1
    ok(a["envoyes"]+a["simules"]>=1,"rappel 1 envoyé : "+json.dumps(a))
    ok(sql(f"select titre from notification where utilisateur_id={pid} and type='rappel' order by id desc limit 1")=="Votre mesure du jour vous attend","rappel 1 : invitation")
    ok("série de 1 jour" in sql(f"select texte from notification where utilisateur_id={pid} and type='rappel' order by id desc limit 1"),"rappel 1 : mentionne la série")
    run(t(1,7))
    ok(n_rappels(pid,1)==1,"pas de doublon")
    run(t(1,10))  # 11:00 Bénin
    ok(sql(f"select titre from notification where utilisateur_id={pid} and type='rappel' order by id desc limit 1")=="Ne perdez pas votre série !","rappel 2 : série en jeu")
    run(t(1,19))  # 20:00 Bénin
    ok(sql(f"select titre from notification where utilisateur_id={pid} and type='rappel' order by id desc limit 1")=="Il reste quelques heures","rappel 3 : il reste quelques heures")
    run(t(1,20))  # 21:00 Bénin, 3 h avant minuit
    ok(sql(f"select titre from notification where utilisateur_id={pid} and type='rappel' order by id desc limit 1")=="Dernière chance aujourd'hui","rappel 4 à 21 h : dernière chance")
    run(t(1,22))
    ok(n_rappels(pid,1)==4,"4 rappels par jour au maximum : "+str(n_rappels(pid,1)))
    ok("email:simule" in sql(f"select detail from rappel_envoi where patient_id={pid} and jour='{(D+datetime.timedelta(days=1)).isoformat()}' and etape=4"),"canal e-mail pris en compte (simulé)")
    # --- retard du planificateur : un seul rappel (le plus récent)
    run(t(2,19))
    ok(sql(f"select count(*) from rappel_envoi where patient_id={pid} and creneau='jour' and jour='{(D+datetime.timedelta(days=2)).isoformat()}' and statut='ignore'")=="2","retard : 1 rappel envoyé, 2 ignorés")
    ok(sql(f"select titre from notification where utilisateur_id={pid} and type='rappel' order by id desc limit 1")=="Vous avez raté votre mesure d'hier","jour sans mesure : « vous avez raté votre mesure d'hier »")
    ok("1 jour" in sql(f"select texte from notification where utilisateur_id={pid} and type='rappel' order by id desc limit 1") or "aucune mesure hier" in sql(f"select texte from notification where utilisateur_id={pid} and type='rappel' order by id desc limit 1"),"texte : aucune mesure hier")
    run(t(2,20))
    ok(sql(f"select count(*) from notification where utilisateur_id={pid} and titre like 'Vous avez raté%'")=="1","mesure ratée annoncée une seule fois")
    # série sans mesure visible (rouge) côté patient
    p.goto(B+"/patient"); p.wait_for_timeout(1200)
    ok(p.locator(".serie-jours span.rate").count()==0,"(avant: suivi démarré aujourd'hui, jours précédents hors suivi)")
    # --- mesure faite : les rappels s'arrêtent
    dm=(D+datetime.timedelta(days=3)).isoformat()
    sql(f"insert into mesure (patient_id,systole,diastole,niveau,mesure_le) values ({pid},120,75,'vert','{dm} 06:30:00+00')")
    run(t(3,7)); run(t(3,10)); run(t(3,19))
    ok(n_rappels(pid,3)==0,"mesure faite : aucun rappel ce jour-là")
    # --- avant la date de début, rien ne part (rappel du matin d'un suivi démarré l'après-midi)
    # --- arrêt du suivi
    pm.goto(B+f"/medecin/{pid}"); pm.wait_for_timeout(1000)
    ok("Suivi en cours depuis" in pm.inner_text("body"),"dossier : suivi en cours")
    pm.fill("#motif","tension stabilisée")
    pm.locator("form:has(#motif) button[type=submit]").evaluate("e=>e.click()"); pm.wait_for_timeout(2500)
    ok(sql(f"select suivi_fin is not null from patient where utilisateur_id={pid}")=="t","suivi arrêté")
    ok("Suivi arrêté" in pm.inner_text("body") and "tension stabilisée" in pm.inner_text("body"),"dossier : suivi arrêté + motif")
    ok(sql(f"select count(*) from notification where utilisateur_id={pid} and type='suivi'")=="2","patient notifié de l'arrêt")
    before=n_rappels(pid); run(t(4,7)); run(t(4,19))
    ok(n_rappels(pid)==before,"suivi arrêté : plus de rappels")
    pm.goto(B+"/medecin"); ok("Suivi arrêté" in pm.inner_text("body"),"liste : statut Suivi arrêté")
    # reprise
    pm.goto(B+f"/medecin/{pid}"); pm.wait_for_timeout(800)
    ok("Reprendre le suivi" in pm.inner_text("body"),"bouton Reprendre le suivi")
    pm.locator("button:has-text('Reprendre le suivi')").evaluate("e=>e.click()"); pm.wait_for_timeout(2000)
    ok(sql(f"select suivi_fin is null from patient where utilisateur_id={pid}")=="t","suivi repris")
    # un médecin ne peut pas démarrer le suivi d'un patient d'un autre
    # --- profil patient : e-mail et canaux
    p.goto(B+"/patient/profil"); p.wait_for_timeout(1000)
    ok(p.locator("input[name=rappel_push]").count()==1 and p.locator("input[name=rappel_email]").count()==1,"profil : cases push et e-mail")
    ok(p.locator("#email").input_value()=="nouvel@test.org","profil : e-mail affiché et modifiable")
print("ECHECS:",fails or "aucun")
