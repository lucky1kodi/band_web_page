
async function loadProfiles() {
    const scriptURL = document.currentScript.src;
    const DATA_URL = new URL('https://gist.githubusercontent.com/lucky1kodi/ebdde1f6f2381731f1c34a959d885c46/raw/band-profile.json', scriptURL);

    try {
        const response = await fetch(DATA_URL);

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data.profiles)) {
            throw new Error('Invalid profiles.json structure');
        }

        const directory = document.getElementById('profile-directory');
        const profilePage = document.getElementById('profile-content');

        if (directory) {
            renderDirectory(data.profiles, directory);
        }

        if (profilePage) {
            renderProfile(data.profiles, profilePage);
        }

    } catch (error) {
        console.error('Failed to load profiles:', error);

        const directory = document.getElementById('profile-directory');
        const profilePage = document.getElementById('profile-content');

        if (directory) {
            directory.textContent = 'Failed to load profiles.';
        }

        if (profilePage) {
            profilePage.textContent = 'Failed to load profile.';
        }
    }
}


function renderDirectory(profiles, container) {
    container.replaceChildren();

    profiles.forEach(profile => {
        const card = document.createElement('a');
        card.className = 'profile-card';
        card.href = `profiles/?id=${encodeURIComponent(profile.id)}`;

        const portrait = document.createElement('div');
        portrait.className = 'portrait';

        const image = document.createElement('img');
        image.src = profile.portrait;
        image.alt = profile.alt;
        image.loading = 'lazy';

        const view = document.createElement('span');
        view.className = 'view';
        view.textContent = 'VIEW PROFILE ↗';

        portrait.append(image, view);

        const name = document.createElement('div');
        name.className = 'profile-name';

        const heading = document.createElement('h2');
        heading.textContent = profile.name;

        const role = document.createElement('span');
        role.textContent = profile.role;

        name.append(heading, role);
        card.append(portrait, name);
        container.appendChild(card);
    });
}


function renderProfile(profiles, container) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    const profile = profiles.find(item => item.id === id);

    container.replaceChildren();

    if (!profile) {
        const message = document.createElement('p');
        message.textContent = 'Profile not found.';
        container.appendChild(message);
        return;
    }

    document.title = `${profile.name} — U/GRND`;

    const headerNote = document.getElementById('profile-header-note');
    headerNote.textContent =
        `PROFILE / ${profile.tag || profile.name.toUpperCase()}`;

    const back = document.createElement('a');
    back.className = 'back';
    back.href = '../index.html';
    back.textContent = '← BACK TO DIRECTORY';

    const tag = document.createElement('p');
    tag.className = 'profile-tag';

    if (profile.tag) {
        tag.textContent = `[ ${profile.tag} ]`;
    }

    const heading = document.createElement('h1');
    heading.textContent = profile.name;

    const description = document.createElement('p');
    description.className = 'building';
    description.textContent = profile.description;

    container.append(back);

    if (profile.tag) {
        container.append(tag);
    }

    container.append(heading, description);
}

console.log("Working...");
loadProfiles();
