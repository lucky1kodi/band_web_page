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
