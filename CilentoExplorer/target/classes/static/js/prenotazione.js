
const f = document.querySelector('#form');
const a = document.querySelector('#attivita');
const s = document.querySelector('#sessione');
const m = document.querySelector('#message');

const params = new URLSearchParams(location.search);
const formatEuro = n => Number.isFinite(n) ? n.toLocaleString('it-IT', {style:'currency', currency:'EUR'}) : '—';

async function get(url) {
    const r = await fetch(url);

    if (!r.ok) {
        throw Error('Impossibile caricare i dati');
    }

    return r.json();
}

function option(sel, value, text) {
    const o = document.createElement('option');

    o.value = value;
    o.textContent = text;

    sel.append(o);
}

const day = document.querySelector('#dataVisita');
const slots = document.querySelector('#orari');
const localDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = new Date();
day.min = localDate(today);
const lastDay = new Date(today);
lastDay.setDate(today.getDate() + 29);
day.max = localDate(lastDay);
day.value = localDate(today);

async function loadSessions() {
    s.value = '';
    slots.replaceChildren();
    if (!a.value || !day.value) {
        slots.textContent = 'Seleziona un’attività e una data.';
        return;
    }
    slots.textContent = 'Caricamento degli orari...';
    try {
        const data = await get('/api/sessioni?attivitaId=' + encodeURIComponent(a.value));
        const selected = data.filter(x => x.dataOraInizio.slice(0, 10) === day.value);
        const availability = await Promise.all(selected.map(async x => {
            const d = await get('/api/sessioni/' + x.idSessione + '/disponibilita');
            return { session: x, posti: d.postiDisponibili };
        }));
        slots.replaceChildren();
        const available = availability.filter(x => x.posti > 0);
        if (!available.length) {
            slots.textContent = 'Nessun orario disponibile per il giorno selezionato.';
            return;
        }
        for (const { session, posti } of available) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'slot-button';
            button.textContent = session.dataOraInizio.slice(11, 16) + ' · ' + posti + ' posti';
            button.setAttribute('aria-pressed', 'false');
            button.addEventListener('click', () => {
                s.value = String(session.idSessione);
                for (const item of slots.querySelectorAll('button')) {
                    item.setAttribute('aria-pressed', String(item === button));
                }
                m.textContent = '';
            });
            slots.append(button);
        }
    } catch (e) {
        slots.textContent = 'Impossibile caricare gli orari.';
        m.textContent = e.message;
    }
}

async function init() {
    try {
        const data = await get('/api/attivita');

        a.replaceChildren();

        option(a, '', 'Seleziona un’attività');

        for (const x of data) {
            option(a, x.idAttivita, x.titolo);
        }

        if (params.get('attivitaId')) {
            a.value = params.get('attivitaId');
        }

        await loadSessions();

    } catch (e) {
        m.textContent = e.message;
    }
}

a.addEventListener('change', loadSessions);
day.addEventListener('change', loadSessions);

f.addEventListener('submit', async e => {
    e.preventDefault();

    m.className = '';
    if (!s.value) {
        m.className = 'notice error';
        m.textContent = 'Seleziona prima un orario disponibile.';
        return;
    }

    const b = f.querySelector('button');
    b.disabled = true;

    try {
        const data = Object.fromEntries(new FormData(f));

        data.idSessione = Number(data.idSessione);
        data.numeroPartecipanti = Number(data.numeroPartecipanti);

        const r = await fetch('/api/prenotazioni', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!r.ok) {
            throw Error(
                r.status === 409
                    ? 'Posti insufficienti. Riprova scegliendo un’altra sessione.'
                    : 'Prenotazione non riuscita. Controlla i dati.'
            );
        }

        const result = await r.json();
        const p = result.prenotazione;
        // Il riepilogo rimane disponibile dopo l'invio, senza ulteriori chiamate API.
        f.hidden = true;
        const conferma = document.querySelector('#conferma');
        conferma.hidden = false;
        conferma.replaceChildren();
        const title = document.createElement('h2');
        title.textContent = 'Prenotazione confermata!';
        conferma.append(title);
        const subtitle = document.createElement('p');
        subtitle.textContent = 'La tua esperienza è stata prenotata correttamente.';
        conferma.append(subtitle);
        const code = document.createElement('div');
        code.className = 'booking-code';
        code.textContent = p.codicePrenotazione;
        conferma.append(code);
        const details = [
            ['Esperienza', p.sessione?.attivita?.titolo || a.selectedOptions[0]?.textContent || '—'],
            ['Data e ora', p.sessione?.dataOraInizio ? new Date(p.sessione.dataOraInizio).toLocaleString('it-IT') : '—'],
            ['Partecipanti', String(p.numeroPartecipanti)],
            ['Totale indicativo', formatEuro(Number(p.sessione?.attivita?.prezzoPersona || 0) * Number(p.numeroPartecipanti))],
            ['Intestatario', [p.partecipante?.nome, p.partecipante?.cognome].filter(Boolean).join(' ')],
            ['Stato', p.statoPrenotazione]
        ];
        const dl = document.createElement('dl');
        dl.className = 'booking-details';
        for (const [label, value] of details) {
            const dt = document.createElement('dt'); dt.textContent = label;
            const dd = document.createElement('dd'); dd.textContent = value || '—';
            dl.append(dt, dd);
        }
        conferma.append(dl);
        const info = document.createElement('p');
        info.className = 'booking-confirmation-note';
        info.textContent = 'Conserva la ricevuta: potrai mostrarla il giorno dell’esperienza. Nessuna email viene inviata.';
        conferma.append(info);
        const actions = document.createElement('div');
        actions.className = 'booking-receipt-actions';
        const feedback = document.createElement('p');
        feedback.className = 'booking-receipt-feedback';
        feedback.setAttribute('role', 'status');
        const download = document.createElement('button');
        download.type = 'button';
        download.className = 'receipt-download';
        download.textContent = '↓ Salva come PDF';
        download.addEventListener('click', () => {
            try { scaricaRicevuta(p); }
            catch (e) { feedback.textContent = e.message; }
        });
        const print = document.createElement('button');
        print.type = 'button';
        print.className = 'receipt-print';
        print.textContent = '▣ Stampa ricevuta';
        print.addEventListener('click', () => {
            try { stampaRicevuta(p); }
            catch (e) { feedback.textContent = e.message; }
        });
        actions.append(download, print);
        conferma.append(actions, feedback);
        const back = document.createElement('a');
        back.href = '/attivita.html';
        back.className = 'button';
        back.textContent = 'Scopri altre esperienze';
        conferma.append(back);
        conferma.scrollIntoView({behavior: 'smooth', block: 'start'});

    } catch (err) {
        m.className = 'notice error';
        m.textContent = err.message;

    } finally {
        b.disabled = false;
    }
});

init();
