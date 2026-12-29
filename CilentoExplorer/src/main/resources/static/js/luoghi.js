const results = document.querySelector('#results');
const search = document.querySelector('#search');
const category = document.querySelector('#category');
const count = document.querySelector('#catalog-count');
let places = [];

function element(tag, text, className = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
}

function render() {
    const term = search.value.trim().toLocaleLowerCase('it');
    const selected = category.value;
    const visible = places.filter(place => {
        const text = `${place.nome} ${place.localita || ''}`.toLocaleLowerCase('it');
        return text.includes(term) && (!selected || place.categoria === selected);
    });

    results.replaceChildren();
    count.textContent = `${visible.length} luoghi trovati`;
    if (!visible.length) {
        results.append(element('p', 'Nessun luogo corrisponde ai filtri selezionati.'));
        return;
    }

    for (const place of visible) {
        const card = element('article', '', 'card place-card');
        const cover = element('div', place.categoria || 'Cilento', 'place-cover');
        if (place.immagine && /^\/(?!\/)[^\s]*$/.test(place.immagine)) {
            const img = document.createElement('img');
            img.src = place.immagine;
            img.alt = `Veduta di ${place.nome}`;
            img.loading = 'lazy';
            img.addEventListener('error', () => cover.replaceChildren(document.createTextNode(place.categoria || 'Cilento')), { once: true });
            cover.replaceChildren(img);
        }
        card.append(cover);
        card.append(element('p', place.categoria || 'Luogo di interesse', 'eyebrow'));
        card.append(element('h2', place.nome));
        card.append(element('p', place.localita || '', 'muted'));
        card.append(element('p', (place.descrizione || '').slice(0, 175) + ((place.descrizione || '').length > 175 ? '…' : '')));
        const link = element('a', 'Scopri il luogo →', 'button');
        link.href = `/dettaglio-luogo.html?id=${encodeURIComponent(place.idLuogo)}`;
        card.append(link);
        results.append(card);
    }
}

async function init() {
    try {
        const response = await fetch('/api/luoghi');
        if (!response.ok) throw new Error('Impossibile caricare i luoghi.');
        places = await response.json();
        const categories = [...new Set(places.map(p => p.categoria).filter(Boolean))].sort();
        for (const value of categories) {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            category.append(option);
        }
        render();
    } catch (error) {
        results.replaceChildren(element('p', error.message, 'notice error'));
    }
}

search.addEventListener('input', render);
category.addEventListener('change', render);
init();
