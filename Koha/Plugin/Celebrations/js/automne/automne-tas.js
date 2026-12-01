document.addEventListener('DOMContentLoaded', () => {
    const options = window['automneThemeOptions'] || {};
    const modeTas = options.position_tas || 'tas_ecran';

    const MAX_ELEMENTS_TAS = 50;
    const elementsPoses = [];

    const tasContainer = document.createElement('div');
    tasContainer.classList.add('automne-tas-container');
    tasContainer.classList.add(modeTas === 'tas_ecran' ? 'automne-tas-ecran' : 'automne-tas-page');
    tasContainer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tasContainer);

    // Interface partagée accessible par automne-feuille.js et automne-pomme.js
    window.automneTas = {
        mode: modeTas,

        getBasDePage() {
            return tasContainer.getBoundingClientRect().top;
        },

        ajouter(xEnPixels, bottomPx, taille, rotation, imageSrc) {
            const rect = tasContainer.getBoundingClientRect();
            const largeurRef = rect.width || window.innerWidth;
            const xRelatif = xEnPixels - rect.left;
            if (xRelatif < -taille || xRelatif > largeurRef) return;

            const elementPose = document.createElement('img');
            elementPose.src = imageSrc;
            elementPose.alt = '';
            elementPose.classList.add('automne-element-pose');
            elementPose.style.width = `${taille}px`;

            const leftPercent = (xRelatif / largeurRef) * 100;
            elementPose.style.left = `${leftPercent}%`;
            elementPose.style.bottom = `${bottomPx}px`;
            elementPose.style.transform = `rotate(${rotation}deg)`;

            tasContainer.appendChild(elementPose);
            elementsPoses.push(elementPose);

            // Plafond : disparition en fondu du plus ancien élément
            if (elementsPoses.length > MAX_ELEMENTS_TAS) {
                const plusAncien = elementsPoses.shift();
                plusAncien.style.opacity = '0';
                setTimeout(() => plusAncien.remove(), 400);
            }
        }
    };
}, { once: true });