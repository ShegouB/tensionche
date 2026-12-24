import re, sys, html, requests

BASE = "http://localhost:3100"
echecs = []

def ok(cond, nom, detail=""):
    print(("OK   " if cond else "ECHEC"), nom, ("" if cond else detail))
    if not cond:
        echecs.append(nom)

def texte(r):
    brut = r.text if hasattr(r, "text") else r
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", brut)))

def nu(r):
    """HTML sans les commentaires que React insère entre les mots."""
    return r.text.replace("<!-- -->", "")

def soumettre(s, page, champs, action_form=None, index=0):
    """Envoie un formulaire comme un navigateur sans JS : champs cachés ($ACTION_ID) + valeurs."""
    r = s.get(BASE + page)
    forms = re.findall(r"<form[^>]*>(.*?)</form>", r.text, flags=re.S)
    form = forms[index]
    data = {}
    for tag in re.findall(r"<input[^>]*type=\"hidden\"[^>]*>", form):
        nom = re.search(r'name="([^"]+)"', tag).group(1)
        val = re.search(r'value="([^"]*)"', tag)
        data[nom] = html.unescape(val.group(1)) if val else ""
    data.update(champs)
    return s.post(BASE + page, files={k: (None, str(v)) for k, v in data.items()}, allow_redirects=True)

def connecte(identifiant, mdp="Demo1234!"):
    s = requests.Session()
    r = soumettre(s, "/login", {"identifiant": identifiant, "mdp": mdp})
    return s, r

# --- Ressources PWA
for chemin in ["/manifest.webmanifest", "/sw.js", "/offline.html", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-maskable-512.png", "/icons/apple-touch-icon.png"]:
    r = requests.get(BASE + chemin)
    ok(r.status_code == 200, f"ressource {chemin}", str(r.status_code))
r = requests.get(BASE + "/login")
ok('rel="manifest"' in r.text and 'name="theme-color"' in r.text, "balises PWA dans le HTML")

# --- Pages publiques
for chemin in ["/", "/login", "/register", "/register/medecin"]:
    ok(requests.get(BASE + chemin).status_code == 200, f"page {chemin}")

# --- Accès sans connexion
r = requests.get(BASE + "/patient", allow_redirects=False)
ok(r.status_code in (307, 308, 303) and "/login" in r.headers.get("location", ""), "/patient sans session -> /login", str(r.status_code))
r = requests.get(BASE + "/medecin", allow_redirects=False)
ok(r.status_code in (307, 308, 303) and "/login" in r.headers.get("location", ""), "/medecin sans session -> /login")

# --- Connexion
s, r = connecte("medecin.demo", "mauvais-mdp")
ok("Identifiant ou mot de passe incorrect" in texte(r), "mot de passe erroné refusé")
s, r = connecte("inconnu.xyz")
ok("Identifiant ou mot de passe incorrect" in texte(r), "identifiant inconnu refusé")

med, r = connecte("medecin.demo")
ok(r.url.endswith("/medecin") and "Tous mes patients" in r.text, "connexion médecin", r.url)
t = texte(r)
ok("À traiter en priorité" in t, "liste de priorité visible")
ok("Alerte" in t and "À relancer" in t and "À surveiller" in t and "Stable" in t, "4 statuts présents", t[:600])
# ordre : alerte avant relance avant surveiller avant stable
tab = t.split("Tous mes patients")[1]
pos = [tab.find(n) for n in ["Pierre Alerte", "Fatou Oublieuse", "Mariam Surveillée", "Koffi Stable"]]
ok(pos == sorted(pos) and -1 not in pos, "tri par priorité", str(pos))

# --- Dossier patient côté médecin
ids = re.findall(r'href="/medecin/(\d+)"', r.text)
ok(len(ids) >= 4, "liens vers les dossiers")
alerte_id = None
for i in sorted(set(ids)):
    d = med.get(f"{BASE}/medecin/{i}")
    if "Pierre Alerte" in nu(d):
        alerte_id = i
        ok("<svg" in d.text and "Historique des mesures" in d.text and "186/112" in d.text, "dossier : courbe + historique + valeur 186/112")
ok(alerte_id is not None, "dossier Pierre trouvé")
ok(med.get(f"{BASE}/medecin/999999").status_code == 404, "dossier inexistant -> 404")
ok(med.get(f"{BASE}/medecin/abc").status_code == 404, "id non numérique -> 404")

# --- Patient démo : accès et cloisonnement
pat, r = connecte("patient.eleve")
ok(r.url.endswith("/patient") and "Bonjour" in r.text, "connexion patient", r.url)
ok("Nouveau" in r.text and "Continuez à mesurer matin et soir" in texte(r), "conseil non lu affiché comme Nouveau")
pat.get(BASE + "/patient/conseils")
r2 = pat.get(BASE + "/patient")
ok("Nouveau" not in r2.text, "conseil marqué lu après lecture de la page Conseils")
r3 = pat.get(BASE + "/medecin", allow_redirects=False)
ok("/patient" in r3.headers.get("location", ""), "patient refusé sur /medecin", str(r3.status_code))
r3 = pat.get(f"{BASE}/medecin/{alerte_id}", allow_redirects=False)
ok(r3.status_code in (307, 308, 303) and "/patient" in r3.headers.get("location", ""), "patient refusé sur un dossier")

# --- Saisie de mesures
neuf = requests.Session()
uid = "test.patient1"
r = soumettre(neuf, "/register", {"prenom": "Test", "nom": "Patient", "identifiant": uid, "mdp": "motdepasse1", "mdp2": "motdepasse1", "medecin_id": "", "consentement": "on"})
ok("Choisissez votre médecin" in texte(r), "inscription sans médecin refusée", texte(r)[:300])
page = nu(neuf.get(BASE + "/register"))
medecin_id = [re.search(r'name="medecin_id" value="(\d+)', b).group(1) for b in page.split("<label") if "Dr Awa Démo" in b and "medecin_id" in b][0]
base = {"prenom": "Test", "nom": "Patient", "identifiant": uid, "mdp": "motdepasse1", "mdp2": "motdepasse1", "medecin_id": medecin_id}
r = soumettre(neuf, "/register", base)
ok("consentement" in texte(r).lower() and r.url.endswith("/register") or "Le consentement" in texte(r), "inscription sans consentement refusée")
r = soumettre(neuf, "/register", {**base, "mdp2": "autre-chose"})
ok("pas identiques" in texte(r), "mots de passe différents refusés")
r = soumettre(neuf, "/register", {**base, "mdp": "court", "mdp2": "court", "consentement": "on"})
ok("8 caractères" in texte(r), "mot de passe trop court refusé")
r = soumettre(neuf, "/register", {**base, "identifiant": "Mauvais Id!", "consentement": "on"})
ok("identifiant doit faire" in texte(r).lower() or "L'identifiant doit" in texte(r), "identifiant invalide refusé")
r = soumettre(neuf, "/register", {**base, "consentement": "on", "antecedents": "Diabète de type 2", "traitements": "Amlodipine"})
ok(r.url.endswith("/patient") and "Bonjour" in r.text, "inscription patient réussie", r.url + texte(r)[:200])
ok(("Mesure du matin à faire" in r.text) or ("Mesure du soir à faire" in r.text), "rappel mesure du jour affiché")
ok("Aucune mesure pour le moment" in r.text, "pas de mesure -> message vide")
dup = requests.Session()
r = soumettre(dup, "/register", {**base, "consentement": "on"})
ok("déjà utilisé" in texte(r), "identifiant en double refusé")

def mesure(s, sys_, dia, pouls="", **extra):
    return soumettre(s, "/patient/saisie", {"systole": sys_, "diastole": dia, "pouls": pouls, **extra}, index=1)

r = mesure(neuf, 80, 120)
ok("plus grande que la diastolique" in texte(r), "systole < diastole refusée")
r = mesure(neuf, 400, 90)
ok("entre 60 et 260" in texte(r), "systole hors plage refusée")
r = mesure(neuf, "abc", 80)
ok("chiffres entiers" in texte(r), "valeur non numérique refusée")
r = mesure(neuf, 120, 80, "500")
ok("pouls" in texte(r).lower() and "entre 30 et 220" in texte(r), "pouls hors plage refusé")
r = mesure(neuf, 124, 80, "70", traitement_pris="on")
ok("?r=vert" in r.url and "Tension dans la cible" in texte(r), "mesure normale -> vert", r.url)
ok("à faire" not in r.text.split("<h2")[0], "rappel disparu après saisie")
r = mesure(neuf, 150, 95)
ok("?r=orange" in r.url and "refaites la mesure" in texte(r), "mesure élevée -> orange", r.url)
r = mesure(neuf, 190, 115)
ok("?r=rouge" in r.url and "contactez sans attendre" in texte(r), "mesure très élevée -> rouge", r.url)
r = mesure(neuf, 120, 80, symptomes_oui="on", symptomes="Maux de tête forts")
ok("?r=rouge" in r.url and "Maux de tête forts" in texte(neuf.get(BASE + "/patient/historique")), "symptômes -> rouge + détail dans l'historique")
r = mesure(neuf, 139, 89)
ok("?r=vert" in r.url, "139/89 juste sous le seuil -> vert")
r = mesure(neuf, 140, 80)
ok("?r=orange" in r.url, "140/80 au seuil -> orange")
h = neuf.get(BASE + "/patient")
ok(h.text.count("<circle") >= 10 and "<path" in h.text, "courbe avec points")

# --- Côté médecin : le nouveau patient apparaît en alerte, conseil, seuils
lst = med.get(BASE + "/medecin")
ok("Test Patient" in texte(lst), "nouveau patient visible chez le médecin")
nid = None
for i in sorted(set(re.findall(r'href="/medecin/(\d+)"', lst.text))):
    if "Test Patient" in nu(med.get(f"{BASE}/medecin/{i}")):
        nid = i
d = med.get(f"{BASE}/medecin/{nid}")
ok("Diabète de type 2" in nu(d) and "Amlodipine" in nu(d), "dossier : antécédents et traitements")
ok("En attente de suivi" in texte(d) and "Suivi non démarré" in texte(d), "avant le suivi : statut En attente de suivi (pas de faux « à relancer »)")
ok("À mettre en suivi" in texte(med.get(BASE + "/medecin")), "liste médecin : section « À mettre en suivi »")
r = soumettre(med, f"/medecin/{nid}", {"patient_id": nid}, index=1)
ok("Suivi démarré" in texte(r), "démarrage du suivi par le médecin")
d = med.get(f"{BASE}/medecin/{nid}")
ok("Suivi en cours depuis" in texte(d), "dossier : suivi en cours")
ok("Alerte" in texte(d), "statut Alerte (rouge dans les 24 h)")

r = soumettre(med, f"/medecin/{nid}", {"patient_id": nid, "texte": ""}, index=2)
ok("Écrivez votre conseil" in texte(r), "conseil vide refusé")
r = soumettre(med, f"/medecin/{nid}", {"patient_id": nid, "texte": "Réduisez le sel et mesurez-vous au calme."}, index=2)
ok("Conseil envoyé" in texte(r) and "pas encore lu" in texte(r), "conseil envoyé")
p = neuf.get(BASE + "/patient")
ok("Réduisez le sel" in p.text and "Nouveau" in p.text, "patient reçoit le conseil")

r = soumettre(med, f"/medecin/{nid}", {"patient_id": nid, "seuil_sys_orange": 180, "seuil_dia_orange": 90, "seuil_sys_rouge": 170, "seuil_dia_rouge": 110}, index=3)
ok("Seuils invalides" in texte(r), "seuils incohérents refusés")
r = soumettre(med, f"/medecin/{nid}", {"patient_id": nid, "seuil_sys_orange": 130, "seuil_dia_orange": 85, "seuil_sys_rouge": 170, "seuil_dia_rouge": 105}, index=3)
ok("Seuils enregistrés" in texte(r), "seuils modifiés")
r = mesure(neuf, 132, 80)
ok("?r=orange" in r.url, "nouveau seuil appliqué (132/80 -> orange)", r.url)

# --- Cloisonnement entre médecins
r = requests.Session()
x = soumettre(r, "/register/medecin", {"prenom": "Autre", "nom": "Docteur", "identifiant": "autre.doc", "mdp": "motdepasse1", "mdp2": "motdepasse1", "code": "mauvais"})
ok("Code d'invitation incorrect" in texte(x), "code d'invitation incorrect refusé")
x = soumettre(r, "/register/medecin", {"prenom": "Autre", "nom": "Docteur", "identifiant": "autre.doc", "mdp": "motdepasse1", "mdp2": "motdepasse1", "code": "code-test"})
ok(x.url.endswith("/medecin") and "Aucun patient n'est rattaché" in x.text, "inscription médecin avec code", x.url)
ok(r.get(f"{BASE}/medecin/{nid}").status_code == 404, "médecin B ne voit pas le patient du médecin A")
# tentative d'écriture croisée : envoi de conseil / seuils sur un patient d'un autre médecin
soumettre(r, "/medecin", {}, index=0) if False else None
page_b = r.get(BASE + "/medecin")
# on forge la requête avec l'action d'un autre dossier
action = re.search(r'name="(\$ACTION_ID_[^"]+)"', re.findall(r"<form[^>]*>(.*?)</form>", med.get(f"{BASE}/medecin/{nid}").text, flags=re.S)[1]).group(1)
x = r.post(BASE + "/medecin", files={action: (None, ""), "patient_id": (None, str(nid)), "texte": (None, "intrusion")})
c = med.get(f"{BASE}/medecin/{nid}")
ok("intrusion" not in c.text, "conseil d'un autre médecin refusé")

# --- Déconnexion
x = soumettre(med, "/medecin", {}, index=0)
ok(x.url.endswith("/login"), "déconnexion -> /login", x.url)
ok(med.get(BASE + "/medecin", allow_redirects=False).status_code in (307, 308, 303), "session fermée")

print()
print("ECHECS:", echecs if echecs else "aucun")
sys.exit(1 if echecs else 0)
