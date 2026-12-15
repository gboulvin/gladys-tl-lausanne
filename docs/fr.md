# tl Lausanne

Prochains départs des métros et bus tl à Lausanne.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le magasin d'intégrations externes.
2. Cherchez **tl Lausanne** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'**arrêt** à suivre (par défaut `Lausanne, gare`). Vous pouvez régler le seuil « départ imminent », le seuil de retard et l'intervalle de rafraîchissement (une minute minimum). **Tester l'arrêt** vérifie le nom. Aucun compte ni clé d'API : les données viennent de l'API gratuite [transport.opendata.ch](https://transport.opendata.ch), l'intégration a donc besoin d'Internet (cloud) et ne couvre que la Suisse.

## Utilisation

L'intégration crée un appareil, **tl departures** : minutes avant le prochain et le deuxième départ, retard, ligne et destination du prochain. Ajoutez-le à vos tableaux de bord ou utilisez-le dans des scènes. Un seul arrêt est suivi ; l'appareil reste le même si vous changez d'arrêt.

## Scènes et tableaux de bord

- Déclencheurs : **Départ imminent** (`departure_soon`) et **Départ retardé** (`departure_delayed`), émis une fois par départ, avec la ligne, la destination, les minutes et le retard comme variables. Filtrage possible par ligne.
- Action : **Rafraîchir les départs** lit les départs maintenant et renvoie leur nombre, les minutes, la ligne et la destination du prochain. Elle n'émet jamais de déclencheur.
- Widget : **Prochains départs** liste les prochains départs avec les retards, avec un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-tl-lausanne/issues).
