document.addEventListener('DOMContentLoaded', () => {
    const isInIframe = window.self !== window.top;
    const options = window['automneThemeOptions'] || {};

    const quantite = parseInt(options.quantite_pommes, 10) || 5;
    const apiNamespace = options.api_namespace;

    if (!apiNamespace) {
        console.error("automne-pomme.js : api_namespace est introuvable dans automneThemeOptions.");
        return;
    }

    const appleImages = [
        `/api/v1/contrib/${apiNamespace}/static/images/apple.png`
    ];

    // Constantes d'animation ajustables
    const VITESSE_CHUTE = 4;          // Même vitesse de chute droite pour toutes les pommes
    const VITESSE_ROTATION = 1.4;     // Rotation lente (degrés par image)
    const AMPLITUDE_BALANCEMENT = 8;  // Légère oscillation (angle + ou -, en degrés)
    const HAUTEUR_MAX_TAS = 18;

    class Pomme {
        constructor() {
            this.taille = 30 + Math.random() * 10; // Entre 30px et 40px

            this.element = document.createElement('img');
            this.element.alt = '';
            this.element.setAttribute('aria-hidden', 'true');
            this.element.classList.add('automne-pomme');
            this.element.style.width = `${this.taille}px`;

            document.body.appendChild(this.element);

            // Démarrage échelonné (entre 0 et 4 secondes) pour éviter qu'elles n'arrivent toutes ensemble
            this.reinitialiser(Math.random() * 4000);
        }

        reinitialiser(delaiAttenteMs) {
            this.imageSrc = appleImages[Math.floor(Math.random() * appleImages.length)];
            this.element.src = this.imageSrc;

            // Marge de 20px sur les bords pour éviter qu'une pomme ne soit coupée
            const largeurDisponible = Math.max(window.innerWidth - this.taille - 40, 20);
            this.x = 20 + Math.random() * largeurDisponible;
            this.y = -this.taille - 10;
            this.yCible = 4 + Math.random() * 20; // Position d'accroche en haut de l'écran

            this.rotation = 0;
            this.angleBalancement = 0;
            this.sensRotation = Math.random() < 0.5 ? -1 : 1; // Sens aléatoire lors de la chute
            this.hauteurAtterrissage = Math.random() * HAUTEUR_MAX_TAS;

            this.etat = 'attente';
            this.debutEtat = performance.now();
            this.delaiAttente = delaiAttenteMs;
            this.dureeBalancement = 2000 + Math.random() * 4000; // Entre 2 et 6 secondes

            // Pivot en haut de la pomme pour l'effet pendule pendant le balancement
            this.element.style.transformOrigin = 'top center';
            this.element.style.transform = `translate3d(${this.x}px, ${this.y}px, 0) rotate(0deg)`;
        }

        mettreAJour(maintenant) {
            // PHASE 1 : Attente hors écran avant d'apparaître
            if (this.etat === 'attente') {
                if (maintenant - this.debutEtat >= this.delaiAttente) {
                    this.etat = 'apparition';
                }
                return;
            }

            // PHASE 2 : Slide-in fluide depuis le bord supérieur
            if (this.etat === 'apparition') {
                const distanceRestante = this.yCible - this.y;
                this.y += Math.max(0.6, distanceRestante * 0.08);

                if (this.y >= this.yCible - 0.5) {
                    this.y = this.yCible;
                    this.etat = 'balancement';
                    this.debutEtat = maintenant;
                }

                this.element.style.transform = `translate3d(${this.x}px, ${this.y}px, 0) rotate(0deg)`;
                return;
            }

            // PHASE 3 : Léger balancement de droite à gauche (2 à 6 secondes)
            if (this.etat === 'balancement') {
                this.angleBalancement += 0.05;
                this.rotation = Math.sin(this.angleBalancement) * AMPLITUDE_BALANCEMENT;

                if (maintenant - this.debutEtat >= this.dureeBalancement) {
                    this.etat = 'chute';
                    // On repasse le pivot au centre pour que la pomme tourne sur elle-même en tombant
                    this.element.style.transformOrigin = 'center center';
                }

                this.element.style.transform = `translate3d(${this.x}px, ${this.y}px, 0) rotate(${this.rotation}deg)`;
                return;
            }

            // PHASE 4 : Chute droite à vitesse constante + rotation lente aléatoire
            this.y += VITESSE_CHUTE;
            this.rotation += this.sensRotation * VITESSE_ROTATION;

            const hauteurPomme = this.element.offsetHeight || this.taille;
            const tas = window.automneTas;
            let aAtterri = false;

            if (tas) {
                if (tas.mode === 'tas_ecran') {
                    const seuil = window.innerHeight - hauteurPomme - this.hauteurAtterrissage;
                    if (this.y >= seuil) {
                        tas.ajouter(this.x, this.hauteurAtterrissage, this.taille, this.rotation, this.imageSrc);
                        aAtterri = true;
                    }
                } else if (tas.mode === 'tas_page') {
                    const basDePage = tas.getBasDePage();
                    const seuil = basDePage - hauteurPomme - this.hauteurAtterrissage;

                    if (basDePage <= window.innerHeight + hauteurPomme) {
                        if (this.y >= seuil && this.y <= seuil + VITESSE_CHUTE + 5) {
                            tas.ajouter(this.x, this.hauteurAtterrissage, this.taille, this.rotation, this.imageSrc);
                            aAtterri = true;
                        }
                    } else if (this.y > window.innerHeight) {
                        tas.ajouter(this.x, this.hauteurAtterrissage, this.taille, this.rotation, this.imageSrc);
                        aAtterri = true;
                    }
                }
            }

            if (aAtterri || this.y > window.innerHeight) {
                // Courte pause aléatoire avant que la pomme ne réapparaisse en haut
                this.reinitialiser(500 + Math.random() * 2500);
                return;
            }

            this.element.style.transform = `translate3d(${this.x}px, ${this.y}px, 0) rotate(${this.rotation}deg)`;
        }
    }

    const pommes = [];

    function animer() {
        const maintenant = performance.now();
        for (const pomme of pommes) {
            pomme.mettreAJour(maintenant);
        }
        requestAnimationFrame(animer);
    }

    function demarrer() {
        for (let i = 0; i < quantite; i++) {
            pommes.push(new Pomme());
        }
        animer();
    }

    if (isInIframe) {
        setTimeout(demarrer, 1000);
    } else {
        demarrer();
    }
}, { once: true });
