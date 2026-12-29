package unipegaso.controller;

import unipegaso.dto.NuovaPrenotazione;
import unipegaso.model.Prenotazione;
import unipegaso.service.PrenotazioneService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import java.util.Map;

@RestController
@RequestMapping("/api/prenotazioni")
public class PrenotazioneController {
	private final PrenotazioneService prenotazioni;

	public PrenotazioneController(PrenotazioneService prenotazioni) {
		this.prenotazioni = prenotazioni;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public Map<String, Object> crea(@RequestBody NuovaPrenotazione dati) {
		Prenotazione p = prenotazioni.crea(dati);
		return Map.of("prenotazione", p);
	}
}
