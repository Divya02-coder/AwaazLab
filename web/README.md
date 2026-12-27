# AwaazLab on Netlify

Import Divya02-coder/AwaazLab from GitHub on Netlify, choose main and keep the base directory at the repository root. The root netlify.toml builds and tests this React edition and publishes web/dist alongside Node functions for Sarvam requests and demo storage. No Python server or site-wide API key is needed. Changes to frontend/ and backend/ apply to the desktop edition only.

Run npm ci --prefix web, npm run build --prefix web and npm test --prefix web from the repository root with Node 22. For local API routing use Netlify Dev at the repository root after building.

Open the published URL in a private window and run the sample first. A visitor can choose Connect Sarvam for live requests. The key stays in React state until removed or refreshed. Live requests send it through the Netlify function to Sarvam and use that visitor's credits. Only use synthetic or consented clips. Never commit keys or include them in recordings. Automated tests use mocked Sarvam responses.
