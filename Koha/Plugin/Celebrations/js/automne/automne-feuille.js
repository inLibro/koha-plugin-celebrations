document.addEventListener('DOMContentLoaded', () => {
    const isInIframe = window.self !== window.top;
    const options = window['automneThemeOptions'] || {};

    const quantite = parseInt(options.quantite_feuilles, 10) || 20;
    const apiNamespace = options.api_namespace;

    if (!apiNamespace) {
        console.error("automne-feuille.js : api_namespace est introuvable dans automneThemeOptions.");
        return;
    }

    const leafImages = [
        `/api/v1/contrib/${apiNamespace}/static/images/orange-leaf.png`,
        `/api/v1/contrib/${apiNamespace}/static/images/red-leaf.png`,
        `/api/v1/contrib/${apiNamespace}/static/images/yellow-leaf.png`
    ];

    const HAUTEUR_MAX_TAS = 18;

    class Feuille {
        constructor() {
            this.imageSrc = leafImages[Math.floor(Math.random() * leafImages.length)];
            this.taille = 22 + Math.random() * 16;

            this.xBase = Math.random() * window.innerWidth;
            this.y = Math.random() * Math.max(window.innerHeight - this.taille - HAUTEUR_MAX_TAS, 50);

            this.vitesseY = 0.8 + Math.random() * 1.2;
            this.amplitudeBalancement = 20 + Math.random() * 30;
            this.vitesseBalancement = 0.01 + Math.random() * 0.02;
            this.angleBalancement = Math.random() * Math.PI * 2;

            this.rotation = Math.random() * 360;
            this.vitesseRotation = (Math.random() - 0.5) * 2;
            this.hauteurAtterrissage = Math.random() * HAUTEUR_MAX_TAS;

            this.element = document.createElement('img');
            this.element.src = this.imageSrc;
            this.element.alt = '';
            this.element.setAttribute('aria-hidden', 'true');
            this.element.classList.add('automne-feuille');
            this.element.style.width = `${this.taille}px`;

            document.body.appendChild(this.element);
        }

        reinitialiserEnHaut() {
            this.xBase = Math.random() * window.innerWidth;
            this.y = -this.taille;
            this.angleBalancement = Math.random() * Math.PI * 2;
            this.hauteurAtterrissage = Math.random() * HAUTEUR_MAX_TAS;
        }

        mettreAJour() {
            this.y += this.vitesseY;
            this.angleBalancement += this.vitesseBalancement;
            this.rotation += this.vitesseRotation;

            const currentX = this.xBase + Math.sin(this.angleBalancement) * this.amplitudeBalancement;
            const hauteurFeuille = this.element.offsetHeight || this.taille;

            // Lecture dynamique : s'adapte même si automne-tas.js se charge après
            const tas = window.automneTas;
            let aAtterri = false;

            if (tas) {
                if (tas.mode === 'tas_ecran') {
                    const seuil = window.innerHeight - hauteurFeuille - this.hauteurAtterrissage;
                    if (this.y >= seuil) {
                        tas.ajouter(currentX, this.hauteurAtterrissage, this.taille, this.rotation, this.imageSrc);
                        aAtterri = true;
                    }
                } else if (tas.mode === 'tas_page') {
                    const basDePage = tas.getBasDePage();
                    const seuil = basDePage - hauteurFeuille - this.hauteurAtterrissage;

                    if (basDePage <= window.innerHeight + hauteurFeuille) {
                        if (this.y >= seuil && this.y <= seuil + this.vitesseY + 5) {
                            tas.ajouter(currentX, this.hauteurAtterrissage, this.taille, this.rotation, this.imageSrc);
                            aAtterri = true;
                        }
                    } else if (this.y > window.innerHeight) {
                        tas.ajouter(currentX, this.hauteurAtterrissage, this.taille, this.rotation, this.imageSrc);
                        aAtterri = true;
                    }
                }
            }

            if (aAtterri || this.y > window.innerHeight) {
                this.reinitialiserEnHaut();
                this.element.style.transform = `translate3d(${this.xBase}px, ${this.y}px, 0) rotate(${this.rotation}deg)`;
                return;
            }

            this.element.style.transform = `translate3d(${currentX}px, ${this.y}px, 0) rotate(${this.rotation}deg)`;
        }
    }

    const feuilles = [];

    function animer() {
        for (const feuille of feuilles) {
            feuille.mettreAJour();
        }
        requestAnimationFrame(animer);
    }

    function demarrer() {
        for (let i = 0; i < quantite; i++) {
            feuilles.push(new Feuille());
        }
        animer();
    }

    if (isInIframe) {
        setTimeout(demarrer, 1000);
    } else {
        demarrer();
    }
}, { once: true });