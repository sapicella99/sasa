package unipegaso.service;

import unipegaso.model.*;
import unipegaso.repository.*;
import unipegaso.dto.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class PrenotazioneService {
	private final SessioneRepository sessioni;
	private final PrenotazioneRepository prenotazioni;
	private final PartecipanteRepository partecipanti;

	public PrenotazioneService(SessioneRepository s, PrenotazioneRepository p, PartecipanteRepository u) {
		sessioni = s;
		prenotazioni = p;
		partecipanti = u;
	}

	@Transactional
	public Prenotazione crea(NuovaPrenotazione d) {
		if (d == null || d.idSessione() == null || d.numeroPartecipanti() == null || d.numeroPartecipanti() < 1
				|| d.nome() == null || d.nome().isBlank() || d.cognome() == null || d.cognome().isBlank()
				|| d.email() == null || !d.email().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"))
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dati prenotazione non validi");
		SessioneAttivita s = sessioni.lockById(d.idSessione())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sessione non trovata"));
		if (!"PROGRAMMATA".equals(s.stato) || !s.dataOraInizio.isAfter(LocalDateTime.now()) || s.postiMassimi == null
				|| s.postiMassimi < 1)
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sessione non prenotabile");
		if (prenotazioni.postiOccupati(s.idSessione) + d.numeroPartecipanti() > s.postiMassimi)
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Posti insufficienti");
		Partecipante u = new Partecipante();
		u.nome = d.nome().trim();
		u.cognome = d.cognome().trim();
		u.email = d.email().trim();
		u.telefono = d.telefono();
		u = partecipanti.save(u);
		Prenotazione p = new Prenotazione();
		p.sessione = s;
		p.partecipante = u;
		p.numeroPartecipanti = d.numeroPartecipanti();
		p.dataPrenotazione = LocalDateTime.now();
		p.codicePrenotazione = "CE-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
		return prenotazioni.save(p);
	}

	@Transactional
	public Prenotazione annulla(String codice, String email) {
		Prenotazione p = prenotazioni.findByCodicePrenotazione(codice)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Prenotazione non trovata"));
		sessioni.lockById(p.sessione.idSessione).orElseThrow();
		if (email == null || !p.partecipante.email.equalsIgnoreCase(email.trim()))
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Email non corrispondente");
		if (!p.sessione.dataOraInizio.isAfter(LocalDateTime.now()))
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Attività già iniziata");
		p.statoPrenotazione = "ANNULLATA";
		return p;
	}
}
