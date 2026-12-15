# Élan Chauffeur — Homepage

A responsive, single-page chauffeur-service website built with plain HTML, CSS and JavaScript.

## Project structure

```text
elan-chauffeur/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── .gitignore
└── README.md
```

## Run locally

No build tools or dependencies are required.

1. Download or clone this repository.
2. Open `index.html` in your browser.

For a local development server, you can also run:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Customize before publishing

Search the project files and replace the demo details:

- `Élan Chauffeur` — your business name.
- `04 00 00 00 00` and `+33400000000` — your real phone number.
- `contact@elan-chauffeur.fr` — your real email address.
- Lyon and its region — your service area.
- The Unsplash image URLs in `index.html` — your own licensed photos if desired.

The site uses Google Fonts (DM Sans and Playfair Display) and image URLs hosted by Unsplash, so an internet connection is needed for those external resources.

## Booking form status

The booking form currently validates the fields in the browser and displays a setup message. It does **not** send a booking or email. Connect it to a backend or a form service before using it with customers. Do not collect customer information until the form's data handling and privacy notice are configured.

## Publish with GitHub Pages

1. Create a GitHub repository and upload the contents of this folder.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site; the public URL will appear in the Pages settings.

## License

Add a license file before distributing this project if you want to specify reuse terms.
