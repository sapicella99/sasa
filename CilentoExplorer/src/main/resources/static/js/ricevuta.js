// Ricevuta riepilogativa (non fiscale) generata localmente con jsPDF.
function creaPdfRicevuta(p) {
    if (!window.jspdf?.jsPDF) throw new Error('Libreria PDF non disponibile. Verifica la connessione Internet.');
    const pdf = new window.jspdf.jsPDF({unit:'mm', format:'a4'});
    const sessione = p.sessione || {};
    const attivita = sessione.attivita || {};
    const partecipante = p.partecipante || {};
    const fmtDate = value => {
        if (!value) return 'Non disponibile';
        const d = new Date(value);
        return Number.isNaN(d.getTime()) ? 'Non disponibile' : d.toLocaleDateString('it-IT', {day:'2-digit',month:'long',year:'numeric'});
    };
    const fmtTime = value => value ? String(value).slice(11,16) : '—';
    const money = value => Number(value).toLocaleString('it-IT', {style:'currency',currency:'EUR'});
    const prezzo = Number(attivita.prezzoPersona);
    const n = Number(p.numeroPartecipanti);
    const totaleValido = Number.isFinite(prezzo) && Number.isFinite(n) && prezzo >= 0 && n > 0 && attivita.prezzoPersona != null;
    const w = 210;
    const green = [15, 66, 53], muted = [90, 110, 100], pale = [239, 246, 241];
    const text = (t,x,y,size=11,color=green,bold=false) => {
        pdf.setFont('helvetica', bold ? 'bold' : 'normal'); pdf.setFontSize(size); pdf.setTextColor(...color);
        pdf.text(String(t ?? '—'),x,y);
    };
    const field = (label,value,y) => {
        text(label.toUpperCase(),22,y,8,muted,true);
        const lines = pdf.splitTextToSize(String(value || '—'), 158);
        text(lines,22,y+7,11,green,true);
        return y + 13 + (lines.length-1)*5;
    };
    // Testata e fascia decorativa.
    pdf.setFillColor(...green); pdf.rect(0,0,w,47,'F');
    pdf.setFillColor(189,155,92); pdf.rect(0,45,w,2,'F');
    text('CILENTO EXPLORER',20,20,22,[255,255,255],true);
    text('NATURA  /  STORIA  /  ESPERIENZE',20,28,9,[217,232,222]);
    text('CONFERMA DI PRENOTAZIONE',20,39,10,[255,255,255],true);
    pdf.setFillColor(...pale); pdf.roundedRect(16,57,178,34,4,4,'F');
    text('CODICE PRENOTAZIONE',22,67,8,muted,true);
    text(p.codicePrenotazione || '—',22,80,18,green,true);
    pdf.setFillColor(221,239,226); pdf.roundedRect(148,65,38,12,3,3,'F');
    text(p.statoPrenotazione || 'CONFERMATA',151,73,8,green,true);
    text('LA TUA ESPERIENZA',20,106,11,green,true);
    pdf.setDrawColor(217,229,219); pdf.line(20,111,190,111);
    let y=122;
    y=field('Attivita',attivita.titolo,y);
    y=field('Data della visita',fmtDate(sessione.dataOraInizio),y+3);
    y=field('Orario',fmtTime(sessione.dataOraInizio)+' - '+fmtTime(sessione.dataOraFine),y+3);
    y=field('Partecipanti',p.numeroPartecipanti,y+3);
    y=field('Intestatario',[partecipante.nome,partecipante.cognome].filter(Boolean).join(' '),y+3);
    if (partecipante.email) y=field('Email di riferimento',partecipante.email,y+3);
    const priceY=Math.max(y+7,231);
    pdf.setFillColor(...pale); pdf.roundedRect(16,priceY,178,28,4,4,'F');
    text('IMPORTO TOTALE INDICATIVO',22,priceY+10,9,muted,true);
    text(totaleValido ? money(prezzo*n) : 'Non disponibile',22,priceY+21,17,green,true);
    if (totaleValido) text(money(prezzo)+' x '+n+' partecipanti',187,priceY+18,9,muted,false);
    pdf.setDrawColor(217,229,219); pdf.line(20,273,190,273);
    text('Presenta il codice prenotazione il giorno dell’attivita.',20,281,9,muted);
    text('Documento riepilogativo del prototipo Cilento Explorer - non fiscale.',20,287,8,muted);
    return pdf;
}

function scaricaRicevuta(prenotazione) {
    const pdf=creaPdfRicevuta(prenotazione);
    const codice=String(prenotazione.codicePrenotazione || 'prenotazione').replace(/[^a-zA-Z0-9_-]/g,'_');
    pdf.save('CilentoExplorer_'+codice+'.pdf');
}

function stampaRicevuta(prenotazione) {
    const pdf=creaPdfRicevuta(prenotazione);
    // La stampa apre il PDF nel visualizzatore del browser, da cui si puo stampare.
    pdf.autoPrint();
    const url=pdf.output('bloburl');
    const tab=window.open(url,'_blank');
    if (!tab) throw new Error('Consenti i popup per aprire la ricevuta da stampare.');
    tab.focus();
}
