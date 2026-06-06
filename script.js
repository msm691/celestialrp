document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. PRELOADER ---
    window.addEventListener('load', () => {
        const preloader = document.getElementById('preloader');
        setTimeout(() => {
            preloader.style.opacity = '0';
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 500);
        }, 800);
    });

    // --- 2. COMPTEUR DE JOUEURS EN DIRECT (VIA API CFX FIVEM) ---
    const livePlayersElement = document.getElementById('live-players');
    const cfxServerCode = '3z6abz'; // Code de votre serveur (cfx.re/join/3z6abz)
    
    async function fetchPlayerCount() {
        if (!livePlayersElement) return;

        try {
            // Appel à l'API publique de Cfx.re
            const response = await fetch(`https://servers-frontend.fivem.net/api/servers/single/${cfxServerCode}`);
            
            if (!response.ok) {
                throw new Error("Impossible de joindre l'API FiveM");
            }
            
            const data = await response.json();
            
            // On vérifie si la donnée existe bien
            if (data && data.Data && data.Data.clients !== undefined) {
                livePlayersElement.textContent = data.Data.clients;
            } else {
                livePlayersElement.textContent = "0";
            }
        } catch (error) {
            console.error("Erreur du compteur de joueurs :", error);
            livePlayersElement.textContent = "--";
        }
    }

    // On lance la fonction immédiatement au chargement
    fetchPlayerCount();
    // Et on rafraîchit toutes les 60 secondes
    setInterval(fetchPlayerCount, 60000);

    // --- 3. BURGER MENU & NAVIGATION OVERLAY ---
    const burgerIcon = document.getElementById('burger-icon');
    const navOverlay = document.getElementById('nav-overlay');
    const navLinks = document.querySelectorAll('.nav-link');

    function toggleMenu() {
        burgerIcon.classList.toggle('open');
        navOverlay.classList.toggle('active');
    }

    burgerIcon.addEventListener('click', toggleMenu);

    // --- 4. SINGLE PAGE APPLICATION (Changement de sections) ---
    const sections = document.querySelectorAll('.page-section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            
            if(navOverlay.classList.contains('active')){
                toggleMenu();
            }

            sections.forEach(sec => sec.classList.remove('active'));
            
            const targetSection = document.getElementById(targetId);
            if(targetSection) {
                targetSection.classList.add('active');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });

    // --- 5. TABS SYSTEM (Règlement) ---
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const targetPane = document.getElementById(btn.getAttribute('data-tab'));
            if(targetPane) {
                targetPane.classList.add('active');
            }
        });
    });

    // --- 6. ACCORDÉON FAQ ---
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const item = question.parentElement;
            const answer = item.querySelector('.faq-answer');
            
            if(item.classList.contains('active')) {
                item.classList.remove('active');
                answer.style.maxHeight = null;
            } else {
                document.querySelectorAll('.faq-item').forEach(i => {
                    i.classList.remove('active');
                    i.querySelector('.faq-answer').style.maxHeight = null;
                });

                item.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + "px";
            }
        });
    });

    // --- 7. SYSTÈME DE WEBHOOK DISCORD + LIMITATION 24H ---
    const webhookForm = document.getElementById('webhook-form');
    const formStatus = document.getElementById('form-status');

    if(webhookForm) {
        webhookForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const lastSubmissionTime = localStorage.getItem('celestial_staff_submit_time');
            const cooldownTime = 24 * 60 * 60 * 1000;

            if (lastSubmissionTime && (Date.now() - lastSubmissionTime < cooldownTime)) {
                const timeLeft = cooldownTime - (Date.now() - lastSubmissionTime);
                const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
                const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
                
                formStatus.style.display = 'block';
                formStatus.style.color = '#ff3333';
                formStatus.textContent = `❌ Anti-Spam : Vous avez déjà envoyé une candidature. Merci de patienter encore ${hoursLeft}h et ${minutesLeft}min.`;
                return;
            }

            // ⚠️ METTRE LE LIEN DU WEBHOOK DISCORD ICI
            const webhookURL = "https://canary.discord.com/api/webhooks/1512898032327196744/TILtYJQnKpooQvbrw7xLNPHj9ycc0yzIB6QQfgBssIaHdPv7zBP74moZY7ov_UHFuU1P";

            const discordName = document.getElementById('discordName').value;
            const age = document.getElementById('age').value;
            const experience = document.getElementById('experience').value;
            const motivations = document.getElementById('motivations').value;

            const btnSubmit = webhookForm.querySelector('button[type="submit"]');
            btnSubmit.textContent = "Envoi en cours...";
            btnSubmit.disabled = true;

            const payload = {
                username: "Recrutement Celestial RP",
                embeds: [{
                    title: "📝 Nouvelle Candidature Staff",
                    color: 15073382, 
                    fields: [
                        { name: "Pseudo Discord", value: `\`${discordName}\``, inline: true },
                        { name: "Âge", value: `\`${age} ans\``, inline: true },
                        { name: "Expérience en modération", value: experience },
                        { name: "Motivations", value: motivations }
                    ],
                    footer: { text: "Candidature envoyée depuis le site web." },
                    timestamp: new Date().toISOString()
                }]
            };

            fetch(webhookURL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            .then(response => {
                formStatus.style.display = 'block';
                if(response.ok) {
                    formStatus.style.color = '#00ff88';
                    formStatus.textContent = "✅ Votre candidature a été envoyée avec succès au staff !";
                    localStorage.setItem('celestial_staff_submit_time', Date.now());
                    webhookForm.reset();
                } else {
                    formStatus.style.color = '#ff3333';
                    formStatus.textContent = "❌ Une erreur est survenue avec le Webhook Discord.";
                }
            })
            .catch(error => {
                formStatus.style.display = 'block';
                formStatus.style.color = '#ff3333';
                formStatus.textContent = "❌ Erreur de connexion au serveur Discord.";
                console.error(error);
            })
            .finally(() => {
                btnSubmit.textContent = "Envoyer la candidature";
                btnSubmit.disabled = false;
            });
        });
    }

});