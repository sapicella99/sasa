const detail = document.querySelector('#place-detail');
const related = document.querySelector('#related-activities');
const id = new URLSearchParams(window.location.search).get('id');

function node(tag, text = '', className = '') {
    const item = document.createElement(tag);
    item.textContent = text;
    if (className) item.className = className;
    return item;
}

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(response.status === 404 ? 'Luogo non trovato.' : 'Impossibile caricare i dati.');
    }
    return response.json();
}

function section(title, content, className = '') {
    if (!content || !content.trim()) return null;
    const wrapper = node('section', '', className);
    wrapper.append(node('h2', title), node('p', content));
    return wrapper;
}

function photo(src, alt, className) {
    const image = document.createElement('img');
    image.src = src;
    image.alt = alt;
    image.className = className;
    image.loading = 'lazy';
    image.addEventListener('error', () => image.remove(), { once: true });
    return image;
}

function validLocalImage(src) {
    return typeof src === 'string' && /^\/(?!\/)[^\s]*$/.test(src);
}

function addGallery(article, place, gallery) {
    const photos = gallery.filter(item => validLocalImage(item.percorso));
    if (!photos.length && validLocalImage(place.immagine)) {
        photos.push({ percorso: place.immagine, didascalia: place.nome });
    }
    if (!photos.length) return;

    const container = node('section', '', 'place-gallery');
    const main = photo(photos[0].percorso, photos[0].didascalia || place.nome, 'dettaglio-immagine');
    main.loading = 'eager';
    container.append(main);

    if (photos.length > 1) {
        const thumbnails = node('div', '', 'gallery-thumbnails');
        for (const item of photos) {
            const button = node('button', '', 'gallery-thumb');
            button.type = 'button';
            button.setAttribute('aria-pressed', item === photos[0] ? 'true' : 'false');
            button.setAttribute('aria-label', 'Mostra fotografia: ' + (item.didascalia || place.nome));
            button.append(photo(item.percorso, item.didascalia || place.nome, 'gallery-thumb-image'));
            button.addEventListener('click', () => {
                for (const thumb of thumbnails.children) thumb.setAttribute('aria-pressed', 'false');
                button.setAttribute('aria-pressed', 'true');
                main.src = item.percorso;
                main.alt = item.didascalia || place.nome;
            });
            thumbnails.append(button);
        }
        container.append(thumbnails);
    }
    article.append(container);
    // Mappa interattiva del luogo
const latitude = Number(place.latitudine);
const longitude = Number(place.longitudine);

if (
    place.latitudine != null &&
    place.longitudine != null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
) {
    const mapSection = node('section', '', 'place-map');

    mapSection.append(
        node('h2', 'Dove si trova')
    );

    const mapFrame = document.createElement('iframe');

    const delta = 0.015;

    const bbox = [
        longitude - delta,
        latitude - delta,
        longitude + delta,
        latitude + delta
    ].join(',');

    mapFrame.src =
        'https://www.openstreetmap.org/export/embed.html?' +
        'bbox=' + encodeURIComponent(bbox) +
        '&layer=mapnik' +
        '&marker=' + encodeURIComponent(`${latitude},${longitude}`);

    mapFrame.title = `Mappa di ${place.nome}`;
    mapFrame.loading = 'lazy';
    mapFrame.style.width = '100%';
    mapFrame.style.height = '350px';
    mapFrame.style.border = '0';
    mapFrame.style.borderRadius = '12px';

    mapSection.append(mapFrame);
    article.append(mapSection);
}

    // Visualizzatore fotografico accessibile, con chiusura tramite Escape.
    const dialog = document.querySelector('#photo-dialog');
    const enlarged = document.querySelector('#photo-enlarged');
    const caption = document.querySelector('#photo-caption');
    if (dialog && enlarged && caption && typeof dialog.showModal === 'function') {
        const openPhoto = (item) => {
            enlarged.src = item.percorso;
            enlarged.alt = item.didascalia || place.nome;
            caption.textContent = item.didascalia || place.nome;
            dialog.showModal();
        };
        main.addEventListener('click', () => openPhoto({ percorso: main.src, didascalia: main.alt }));
        main.tabIndex = 0;
        main.setAttribute('role', 'button');
        main.setAttribute('aria-label', 'Ingrandisci la fotografia');
        main.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openPhoto({ percorso: main.src, didascalia: main.alt });
            }
        });
    }
}

async function init() {
    if (!id || !/^\d+$/.test(id)) {
        detail.replaceChildren(node('p', 'Identificativo del luogo non valido.', 'notice error'));
        return;
    }

    try {
        // La scheda principale deve restare visibile anche se le API secondarie falliscono.
        const place = await fetchJson(`/api/luoghi/${encodeURIComponent(id)}`);
        const [activities, gallery] = await Promise.all([
            fetchJson(`/api/attivita?luogoId=${encodeURIComponent(id)}`).catch(() => []),
            fetchJson(`/api/luoghi/${encodeURIComponent(id)}/immagini`).catch(() => [])
        ]);

        document.title = `${place.nome} | Cilento Explorer`;
        const article = node('article', '', 'panel place-detail');
        article.append(node('p', place.categoria || 'Luogo di interesse', 'eyebrow'));
        article.append(node('h1', place.nome));
        article.append(node('p', place.localita || '', 'muted'));
        addGallery(article, place, gallery);

        const description = section('Il luogo', place.descrizione);
        if (description) article.append(description);

        for (const [title, value] of [
            ['Storia e territorio', place.storia],
            ['Cosa vedere', place.cosaVedere],
            ['Come arrivare', place.comeArrivare],
            ['Informazioni per la visita', place.informazioniVisita]
        ]) {
            const block = section(title, value);
            if (block) article.append(block);
        }

        const info = node('section', '', 'place-info');
        info.append(node('h2', 'Informazioni utili'));
        info.append(node('p', `Località: ${place.localita || 'Da verificare'}`));
        if (place.indirizzo) info.append(node('p', `Indirizzo: ${place.indirizzo}`));
        if (place.durataConsigliata) info.append(node('p', `Durata consigliata: ${place.durataConsigliata}`));
        info.append(node('p', 'Orari, biglietti e accessibilità vanno verificati sui canali ufficiali prima della visita.', 'muted'));

        if (place.sitoWeb && /^https:\/\//i.test(place.sitoWeb)) {
            const website = node('a', 'Sito ufficiale →', 'button');
            website.href = place.sitoWeb;
            website.target = '_blank';
            website.rel = 'noopener noreferrer';
            info.append(website);
        }
        if (Number.isFinite(place.latitudine) && Number.isFinite(place.longitudine)) {
            const map = node('a', 'Apri la mappa →', 'button');
            map.href = `https://www.openstreetmap.org/?mlat=${place.latitudine}&mlon=${place.longitudine}#map=13/${place.latitudine}/${place.longitudine}`;
            map.target = '_blank';
            map.rel = 'noopener noreferrer';
            info.append(map);

const latitude = Number(place.latitudine);
const longitude = Number(place.longitudine);

if (
    place.latitudine != null &&
    place.longitudine != null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
) {
    // Qui rimane il codice che crea la mappa
}  else {
                article.append(info);
            }
        } 
        detail.replaceChildren(article);

        related.replaceChildren();
        if (!activities.length) {
            related.append(node('p', 'Nessuna attività associata al momento.'));
            return;
        }
        for (const activity of activities) {
            const card = node('article', '', 'card');
            card.append(node('h3', activity.titolo));
            card.append(node('p', activity.descrizione || ''));
            card.append(node('p', `${activity.durataMinuti || '—'} minuti · Difficoltà: ${activity.livelloDifficolta || '—'} · ${activity.prezzoPersona ?? '—'} €`, 'muted'));
            const link = node('a', 'Visualizza sessioni →', 'button');
            link.href = `/prenotazione.html?attivitaId=${encodeURIComponent(activity.idAttivita)}`;
            card.append(link);
            related.append(card);
        }
    } catch (error) {
        detail.replaceChildren(node('p', error.message, 'notice error'));
        related.replaceChildren();
    }
}

init();
