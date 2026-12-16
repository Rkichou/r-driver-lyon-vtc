# R-Driver Lyon

Site statique, sans base de données. Le formulaire ouvre un message WhatsApp à envoyer manuellement. Les suggestions locales fonctionnent sans réseau. La recherche Photon démarre automatiquement dès deux caractères, avec priorité à Lyon.

## Préversion

Avec Node 22, lancer `node build.cjs` puis servir uniquement le dossier dist. Les préversions restent en noindex. SITE_URL (origine HTTPS sans chemin) ou VERCEL_URL active les liens absolus, les aperçus et les cinq entrées du sitemap.

## Publication

Finaliser les informations de l’entreprise, l’hébergement, la conservation des données et la médiation dans les deux documents. Vérifier la capacité, les conditions commerciales et tester le lien WhatsApp sur téléphone. Configurer SITE_URL et lancer `node build.cjs --production` depuis une copie propre. Sur Vercel, sans SITE_URL, le domaine principal reste une préversion publique non indexable. Définir SITE_URL en production uniquement après finalisation des documents active les contrôles de publication. Vérifier ensuite le domaine dans Search Console et soumettre /sitemap.xml.

## Images

La berline sur les quais est une illustration générée. Les photos de destinations sont adaptées sous CC BY-SA 4.0, auteurs et originaux dans index.html. Autres images provisoires issues d’Unsplash (identifiants photo 1436491865332-7a61a109cc05, 1474487548417-781cb71495f3, 1497366754035-f200968a6e72, 1449965408869-eaa3f722e40d). Polices et licences dans fonts/.
