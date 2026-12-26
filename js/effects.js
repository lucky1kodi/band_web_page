// Decorative cursor trail and click splashes. No external libraries.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !window.matchMedia('(pointer:fine)').matches) return;
  let last = 0;
  function drop(x, y, kind) {
    const el = document.createElement('i');
    el.className = `blood ${kind}`;
    const size = kind === 'splash' ? 12 + Math.random() * 23 : 5 + Math.random() * 9;
    const angle = Math.random() * Math.PI * 2;
    const distance = kind === 'splash' ? 8 + Math.random() * 35 : 0;
    el.style.cssText = `left:${x + Math.cos(angle)*distance}px;top:${y + Math.sin(angle)*distance}px;width:${size}px;height:${size * (0.7 + Math.random()*.7)}px;`;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove(), {once:true});
  }
  window.addEventListener('pointermove', e => {
    const now = performance.now();
    if (now - last > 35) { drop(e.clientX, e.clientY, 'trail'); last = now; }
  }, {passive:true});
  window.addEventListener('pointerdown', e => {
    for (let i=0;i<9;i++) drop(e.clientX, e.clientY, 'splash');
  }, {passive:true});
  unhide();
  loadComments();
  loadProfiles();
})();

function unhide(){
  const s1= document.getElementById("works");
  s1.hidden=false;
  const s2= document.getElementById("feedback");
  s2.hidden=false;
}

async function loadComments() {

  const GIST_ID = 'cd65146c0888ff8a2d7cc60cea100c48';
  const GIST_FILE = 'band-reviews.json';

  const container = document.getElementById('feedback-container');

  container.textContent = 'Loading reviews...';

  try {
    const response = await fetch(
      `https://api.github.com/gists/${GIST_ID}`,
      {
        headers: {
          Accept: 'application/vnd.github+json'
        },
        cache: 'no-store'
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status}`);
    }

    const gist = await response.json();

    const file = gist.files?.[GIST_FILE];

    if (!file) {
      throw new Error(`File ${GIST_FILE} not found in Gist`);
    }

    const data = JSON.parse(file.content);

    if (!Array.isArray(data.reviews)) {
      throw new Error('Invalid reviews.json structure');
    }

    container.replaceChildren();
    renderComments(data.reviews, container);

  } catch (error) {
    container.textContent = `Failed to load reviews: ${error.message}`;
    console.error(error);
  }
}


function renderComments(comments, parentElement) {
  comments.forEach(commentData => {

    const commentDiv = document.createElement('div');
    commentDiv.className = 'comment';

    // Author and score
    const author = document.createElement('div');
    author.className = 'author';

    author.textContent =
    `u/${commentData.author}`;

    // Comment body
    const body = document.createElement('p');
    body.textContent = commentData.body;

    commentDiv.appendChild(author);
    commentDiv.appendChild(body);

    // Nested replies
    if (
      Array.isArray(commentData.replies) &&
      commentData.replies.length > 0
    ) {
      const repliesContainer = document.createElement('div');
      repliesContainer.className = 'reply';

      renderComments(
        commentData.replies,
        repliesContainer
      );

      commentDiv.appendChild(repliesContainer);
    }

    parentElement.appendChild(commentDiv);
  });
}
async function loadProfiles() {
  const scriptURL = document.currentScript.src;
  const DATA_URL = new URL(
    'https://gist.githubusercontent.com/lucky1kodi/ebdde1f6f2381731f1c34a959d885c46/raw/band-profile.json',
    scriptURL
  );

  const profile = document.getElementById('profile');
  const baseDirectoryUrl = new URL('./', window.location.href).href;
  console.log(baseDirectoryUrl);


  try {
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data.profiles)) {
      throw new Error('Invalid band-profile.json structure');
    }

    profile.replaceChildren();

    for (const member of data.profiles) {

      const card = document.createElement('a');
      card.className = 'profile-card';
      card.href = `${baseDirectoryUrl}/profile/profile.html?id=${member.id}`; //use `` when inserting variable and '' when inserting just text

      const portrait = document.createElement('div');
      portrait.className = 'portrait';

      const image = document.createElement('img');
      image.src = member.portrait;
      image.alt = member.alt;
      image.loading = 'lazy';

      const view = document.createElement('span');
      view.className = 'view';
      view.textContent = 'VIEW PROFILE ↗';

      portrait.append(image, view);

      const profileName = document.createElement('div');
      profileName.className = 'profile-name';

      const heading = document.createElement('h2');
      heading.textContent = member.name;

      const role = document.createElement('span');
      role.textContent = member.role;

      profileName.append(heading, role);
      card.append(portrait, profileName);
      portrait.append(image,view);

      profile.appendChild(card);
    }

    /*
    <a class="profile-card" href="profiles/vinay.html">//card
    <div class="portrait">
    <img src="profiles/v.jpg" alt="Fox portrait" loading="lazy">
    <span class="view">VIEW PROFILE ↗</span>
    </div>
    <div class="profile-name">
    <h2>Vinay</h2>
    <span>WEB MANAGER</span>
    </div>
    </a>
    */
  } catch (error) {
    console.error('Failed to load profiles:', error);
    profile.textContent = 'Failed to load profiles.';
  }
}
