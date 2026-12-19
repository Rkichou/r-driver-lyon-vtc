# R-Driver Lyon

Site statique, sans base de données. Le formulaire ouvre un message WhatsApp à envoyer manuellement. Les suggestions locales fonctionnent sans réseau. La recherche Photon démarre automatiquement dès deux caractères, avec priorité à Lyon.

## Préversion

Avec Node 22, lancer `node build.cjs` puis servir uniquement le dossier dist. Les préversions restent en noindex. SITE_URL (origine HTTPS sans chemin) ou VERCEL_URL active les liens absolus, les aperçus des préversions.

