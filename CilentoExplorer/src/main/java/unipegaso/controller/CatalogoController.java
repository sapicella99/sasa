package unipegaso.controller;

import unipegaso.repository.*;
import unipegaso.model.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api")
public class CatalogoController {
	private final LuogoRepository luoghi;
	private final AttivitaRepository attivita;
	private final SessioneRepository sessioni;
	private final PrenotazioneRepository prenotazioni;

	public CatalogoController(LuogoRepository l, AttivitaRepository a, SessioneRepository s, PrenotazioneRepository p) {
		luoghi = l;
		attivita = a;
		sessioni = s;
		prenotazioni = p;
	}

	@GetMapping("/luoghi")
	public List<LuogoInteresse> luoghi() {
		return luoghi.findByAttivoTrue();
	}

	@GetMapping("/luoghi/{id}")
	public LuogoInteresse luogo(@PathVariable Long id) {
		return luoghi.findById(id).filter(l -> l.attivo)
				.orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
						org.springframework.http.HttpStatus.NOT_FOUND, "Luogo non trovato"));
	}

	@GetMapping("/attivita")
	public List<Attivita> attivita(@RequestParam(required = false) Long luogoId) {
		return luogoId == null ? attivita.findByAttivaTrue() : attivita.findByLuogo_IdLuogoAndAttivaTrue(luogoId);
	}

	@GetMapping("/sessioni")
	public List<SessioneAttivita> sessioni(@RequestParam Long attivitaId) {
		return sessioni.findByAttivita_IdAttivitaOrderByDataOraInizioAsc(attivitaId).stream()
				.filter(s -> "PROGRAMMATA".equals(s.stato) && s.dataOraInizio.isAfter(java.time.LocalDateTime.now()))
				.toList();
	}

	@GetMapping("/sessioni/{id}/disponibilita")
	public Map<String, Object> disponibilita(@PathVariable Long id) {
		SessioneAttivita s = sessioni.findById(id).orElseThrow();
		return Map.of("idSessione", id, "postiDisponibili",
				Math.max(0, s.postiMassimi - prenotazioni.postiOccupati(id)));
	}
}
