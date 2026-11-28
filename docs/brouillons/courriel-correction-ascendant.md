# Brouillon — courriel « correction de l'Ascendant »

**Statut** : brouillon, rien n'a été envoyé. À relire, ajuster et envoyer par PY.

**Contexte** : la PR #50 (24 novembre 2026) a corrigé trois erreurs présentes
depuis le lancement : l'Ascendant affiché était en fait le Descendant (le signe
opposé), les maisons étaient mal découpées, et l'heure de naissance était lue
comme une heure UTC (8 h à Montréal était calculé pour 4 h). Toutes les cartes
calculées avant le 24 novembre ont un Ascendant et des maisons faux. Les
positions des planètes dans les signes étaient justes.

**Destinataires suggérés** : les comptes qui ont au moins une carte sauvegardée
avant le 24 novembre 2026 (table `saved_charts`, `created_at` < 2026-11-24).

**Expéditeur** : l'adresse habituelle des courriels Natalune (Resend).

---

## Objet

Ton Ascendant a changé (et c'est notre faute)

*Variante plus sobre : « Une correction importante sur ta carte du ciel »*

## Corps (français)

Bonjour {prénom},

On te doit une explication.

En revérifiant nos calculs ce mois-ci, on a trouvé une erreur dans la façon
dont Natalune calculait l'Ascendant. Depuis le lancement, le site affichait en
fait ton **Descendant**, c'est-à-dire le signe opposé, et tes maisons étaient
découpées à partir de ce mauvais point. L'heure de naissance était aussi mal
convertie selon ton fuseau horaire.

C'est corrigé depuis le 24 novembre, et nos calculs sont maintenant vérifiés
par des tests automatiques (par exemple : au lever du soleil, le Soleil doit
se trouver exactement sur l'Ascendant).

**Ce qui change pour toi**
- Ton Ascendant n'est probablement plus le même. Souvent, c'est le signe
  opposé à celui qu'on t'avait donné.
- Tes maisons, et donc la place de tes planètes dans les domaines de ta vie,
  sont maintenant justes.
- Ton Soleil, ta Lune et les signes de tes planètes ne changent pas : ils
  étaient bien calculés.

**Ce que tu peux faire**
Rouvre ta carte depuis ton compte, elle se recalcule automatiquement :
{lien vers https://natalune.com/mon-compte/lectures}

Les PDF que tu as téléchargés avant le 24 novembre contiennent l'ancien
Ascendant. Tu peux en générer un nouveau en un clic depuis la même page.

Si tu avais pris Premium et que cette erreur te fait regretter ton achat,
réponds simplement à ce courriel : on te rembourse, sans discussion.

Merci de ta confiance, et désolé pour l'erreur.

{signature}

---

## Body (English, for English-language accounts)

**Subject**: Your Ascendant has changed (and it's our fault)

Hi {first name},

We owe you an explanation. While re-checking our calculations this month, we
found an error in how Natalune computed the Ascendant: since launch, the site
was actually showing your **Descendant**, the opposite sign, and your houses
were laid out from that wrong point. Birth times were also converted to the
wrong time zone.

It has been fixed since November 24, and our calculations are now checked by
automated tests.

- Your Ascendant has probably changed, often to the opposite sign.
- Your houses are now correct.
- Your Sun, Moon and planet signs don't change: they were right.

Reopen your chart from your account and it recalculates automatically:
{link to https://natalune.com/mon-compte/lectures}. PDFs downloaded before
November 24 show the old Ascendant; you can generate a new one in one click.

If you bought Premium and this makes you regret it, just reply to this email
and we'll refund you, no questions asked.

Thank you for your trust, and sorry for the mistake.

{signature}

---

## À vérifier avant l'envoi
- [ ] La page `/mon-compte/lectures` rouvre bien une ancienne carte avec le
      nouveau calcul (elle recalcule à partir des données de naissance
      sauvegardées : c'est le cas depuis la PR #50).
- [ ] La promesse de remboursement hors délai de 14 jours est un geste
      commercial : à garder seulement si PY est d'accord.
- [ ] Envoyer d'abord à soi-même (« test » dans l'objet), lire les en-têtes
      SPF / DKIM / DMARC.
