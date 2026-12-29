// Catalogo delle attività: usa i dati esistenti dell'API, senza modificarli.
const results = document.querySelector('#results');
const searchInput = document.querySelector('#activity-search');
const difficultySelect = document.querySelector('#activity-difficulty');
const counter = document.querySelector('#activity-count');
const params = new URLSearchParams(window.location.search);
const placeId = params.get('luogoId');
let activities = [];

function element(tag, text = '', className = '') {
    const item = document.createElement(tag);
    item.textContent = text;
    if (className) item.className = className;
    return item;
}

function money(value) {
    if (value == null || value === '') return 'Prezzo da verificare';
    const amount = Number(value);
    return Number.isFinite(amount)
        ? new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount) + ' / persona'
        : 'Prezzo da verificare';
}

function cardFor(activity) {
    const card = element('article', '', 'card activity-card');
    const place = activity.luogo;
    card.append(element('p', place?.nome || 'Esperienza nel Cilento', 'eyebrow'));
    card.append(element('h2', activity.titolo || 'Attività'));
    if (activity.descrizione) card.append(element('p', activity.descrizione, 'activity-description'));

    const facts = element('div', '', 'activity-facts');
    facts.append(element('span', activity.durataMinuti ? `${activity.durataMinuti} minuti` : 'Durata da verificare'));
    facts.append(element('span', activity.livelloDifficolta ? `Difficoltà: ${activity.livelloDifficolta}` : 'Difficoltà da verificare'));
    facts.append(element('span', money(activity.prezzoPersona)));
    card.append(facts);

    const actions = element('div', '', 'activity-actions');
    const book = element('a', 'Visualizza sessioni →', 'button');
    book.href = `/prenotazione.html?attivitaId=${encodeURIComponent(activity.idAttivita)}`;
    actions.append(book);
    if (place?.idLuogo != null) {
        const detail = element('a', 'Scopri il luogo', 'activity-secondary-link');
        detail.href = `/dettaglio-luogo.html?id=${encodeURIComponent(place.idLuogo)}`;
        actions.append(detail);
    }
    card.append(actions);
    return card;
}

function render() {
    const term = (searchInput?.value || '').trim().toLocaleLowerCase('it');
    const difficulty = difficultySelect?.value || '';
    const filtered = activities.filter(activity => {
        const haystack = `${activity.titolo || ''} ${activity.descrizione || ''} ${activity.luogo?.nome || ''} ${activity.luogo?.localita || ''}`.toLocaleLowerCase('it');
        return haystack.includes(term) && (!difficulty || activity.livelloDifficolta === difficulty);
    });
    results.replaceChildren();
    counter.textContent = `${filtered.length} ${filtered.length === 1 ? 'attività trovata' : 'attività trovate'}`;
    if (!filtered.length) {
        results.append(element('p', activities.length ? 'Nessuna attività corrisponde ai filtri.' : 'Nessuna attività disponibile al momento.', 'notice'));
        return;
    }
    filtered.forEach(activity => results.append(cardFor(activity)));
}

async function init() {
    if (!results || !searchInput || !difficultySelect || !counter) return;
    try {
        if (placeId !== null && !/^\d+$/.test(placeId)) throw new Error('Identificativo del luogo non valido.');
        const url = placeId === null ? '/api/attivita' : `/api/attivita?luogoId=${encodeURIComponent(placeId)}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Impossibile caricare le attività. Riprova più tardi.');
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error('Risposta delle attività non valida.');
        activities = data;
        const difficulties = [...new Set(activities.map(a => a.livelloDifficolta).filter(Boolean))].sort();
        difficulties.forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            difficultySelect.append(option);
        });
        searchInput.addEventListener('input', render);
        difficultySelect.addEventListener('change', render);
        render();
    } catch (error) {
        counter.textContent = '';
        results.replaceChildren(element('p', error.message, 'notice error'));
    }
}

init();
