// JIR TV - JS principal pour page d'accueil Netflix-like

document.addEventListener('DOMContentLoaded', () => {
  // Navigation dynamique (header/sidebar)
  document.querySelectorAll('.jir-nav-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const section = btn.getAttribute('data-section');
      document.querySelectorAll('.jir-section').forEach(sec => sec.style.display = 'none');
      if (section) {
        const target = document.getElementById(section) || document.querySelector(`section#${section}`);
        if (target) target.style.display = 'block';
      }
      document.querySelectorAll('.jir-nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Preview vidéo "Ma Copine Jalouse" (lecture auto 30s, pause, relance au clic)
  const preview = document.getElementById('preview-paulyvesettien');
  if (preview) {
    let previewTimeout;
    preview.currentTime = 0;
    preview.muted = true;
    preview.play();
    preview.onplay = () => {
      clearTimeout(previewTimeout);
      previewTimeout = setTimeout(() => {
        preview.pause();
        preview.setAttribute('poster', '/assets/cover-paulyvesettien.jpg');
      }, 30000);
    };
    preview.onclick = () => {
      preview.currentTime = 0;
      preview.play();
      preview.removeAttribute('poster');
    };
    preview.onended = () => {
      preview.currentTime = 0;
      preview.pause();
      preview.setAttribute('poster', '/assets/cover-paulyvesettien.jpg');
    };
  }

  // Modale avancée type Netflix (dynamique)
  const netflixCards = {
    paulyvesettien: {
      title: 'Des créations de @paulyvesettien',
      subtitle: 'Ma Copine Jalouse',
      desc: 'Une comédie romantique par Paul Yves Ettien. Découvrez la série et d\'autres vidéos du créateur.',
      bg: '/assets/cover-paulyvesettien-bg.jpg',
      miniatures: [
        { title: 'Ma Copine Jalouse', img: '/assets/cover-paulyvesettien.jpg', video: '/video/Ma%20Copine%20Jalouse.mp4' },
        { title: 'Ma Copine Jalouse 2', img: '/assets/cover-paulyvesettien2.jpg', video: '/video/Ma%20Copine%20Jalouse%202.mp4' },
        { title: 'Le nouvel homme de ménage', img: '/assets/cover-nouvelhomme.jpg', video: '/video/Le%20nouvel%20homme%20de%20ménage.mp4' }
      ]
    },
    chernobyl: {
      title: 'Chernobyl',
      subtitle: 'Mini-série',
      desc: 'Mini-série dramatique acclamée.',
      bg: '/assets/cover-chernobyl-bg.jpg',
      miniatures: [
        { title: 'Chernobyl', img: '/assets/cover-chernobyl.jpg', video: '/video/chernobyl.mp4' }
      ]
    },
    rickmorty: {
      title: 'Rick and Morty',
      subtitle: 'Animation',
      desc: 'Animation déjantée et culte.',
      bg: '/assets/cover-rickmorty-bg.jpg',
      miniatures: [
        { title: 'Rick and Morty', img: '/assets/cover-rickmorty.jpg', video: '/video/rickmorty.mp4' }
      ]
    },
    blackpanther: {
      title: 'Black Panther',
      subtitle: 'Action',
      desc: 'Film d\'action et superhéros.',
      bg: '/assets/cover-blackpanther-bg.jpg',
      miniatures: [
        { title: 'Black Panther', img: '/assets/cover-blackpanther.jpg', video: '/video/blackpanther.mp4' }
      ]
    }
  };

  // Action sur tous les boutons "Regarder"
  document.body.addEventListener('click', function(e) {
    const btn = e.target.closest('button[data-video]');
    if (btn && btn.textContent.trim().toLowerCase().includes('regarder')) {
      let cardKey = null;
      const card = btn.closest('.content-card');
      if (card && card.id && netflixCards[card.id.replace('card-','')]) {
        cardKey = card.id.replace('card-','');
      }
      if (cardKey && netflixCards[cardKey]) {
        openNetflixModal(cardKey, 0);
        e.preventDefault();
      }
    }
  });

  // Fonction d'ouverture de la modale Netflix-like
  function openNetflixModal(cardKey, videoIdx = 0) {
    const card = netflixCards[cardKey];
    if (!card) return;
    let modal = document.getElementById('modal-netflix');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-netflix';
      modal.className = 'modal';
      modal.style = 'display:flex;z-index:4000;align-items:flex-start;justify-content:center;';
      document.body.appendChild(modal);
    }
    // Ajout de la photo de profil pour paulyvesettien
    let profileImg = '';
    if(cardKey === 'paulyvesettien') {
      profileImg = `<img class="modal-profile-img" src="/assets/paulyvesettien.jpg" alt="@paulyvesettien">`;
    }
    // HTML structure avec classes et IDs pour JS/CSS
    modal.innerHTML = `
      <div class="modal-content">
        <div style="position:relative;min-height:340px;background:#181818;">
          <img src="${card.bg}" alt="bg" style="width:100%;height:340px;object-fit:cover;filter:brightness(0.7);border-radius:10px 10px 0 0;"/>
          <div class="modal-hero">
            <span>JIR TV EXCLUSIF</span>
            <div style="display:flex;align-items:center;gap:1.2rem;">
              ${profileImg}
              <div class="modal-titles">
                <h2 id="modal-title">${card.title}</h2>
                <h4 id="modal-subtitle">${card.miniatures[videoIdx].title}</h4>
              </div>
            </div>
            <p id="modal-desc">${card.desc}</p>
            <div class="modal-actions">
              <button id="netflix-play">Regarder</button>
              <button id="netflix-list">+ Ma Liste</button>
            </div>
          </div>
        </div>
        <div class="modal-body">
          <video id="netflix-main-video" controls style="width:100%;max-height:60vh;background:#000;border-radius:10px;display:none;"></video>
          <h5 style="color:#fff;margin:1.2rem 0 0.7rem 0;font-size:1.1rem;">Plus de contenus JIR TV</h5>
          <div id="netflix-miniatures" style="display:flex;gap:1rem;overflow-x:auto;"></div>
          <button id="close-netflix-modal">Fermer</button>
        </div>
      </div>
    `;
    // Miniatures dynamiques
    const miniatures = modal.querySelector('#netflix-miniatures');
    card.miniatures.forEach((m, idx) => {
      const div = document.createElement('div');
      div.className = 'miniature';
      div.setAttribute('data-idx', idx);
      div.innerHTML = `<img src="${m.img}" alt="${m.title}"><div>${m.title}</div>`;
      div.onclick = () => {
        // Met à jour le contenu de la modale sans relancer toute la modale
        updateNetflixModal(cardKey, idx);
      };
      miniatures.appendChild(div);
    });
    // Initialisation vidéo (ne lance pas automatiquement)
    const videoEl = modal.querySelector('#netflix-main-video');
    videoEl.src = card.miniatures[videoIdx].video;
    videoEl.style.display = 'none';
    videoEl.pause();
    // Play button lance la vidéo
    modal.querySelector('#netflix-play').onclick = () => {
      videoEl.style.display = 'block';
      videoEl.currentTime = 0;
      videoEl.play();
    };
    // Fermer
    modal.querySelector('#close-netflix-modal').onclick = () => {
      modal.style.display = 'none';
      modal.innerHTML = '';
    };
    modal.style.display = 'flex';
  }

  // Fonction pour mettre à jour le contenu de la modale sans la régénérer entièrement
  function updateNetflixModal(cardKey, videoIdx) {
    const card = netflixCards[cardKey];
    let modal = document.getElementById('modal-netflix');
    if (!modal) return;
    // Met à jour le titre, sous-titre, description, vidéo
    modal.querySelector('#modal-title').textContent = card.title;
    modal.querySelector('#modal-subtitle').textContent = card.miniatures[videoIdx].title;
    // Description personnalisée si besoin (ici, même desc pour toutes)
    modal.querySelector('#modal-desc').textContent = card.desc;
    const videoEl = modal.querySelector('#netflix-main-video');
    videoEl.src = card.miniatures[videoIdx].video;
    videoEl.style.display = 'none';
    videoEl.pause();
  }
});