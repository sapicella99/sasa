package unipegaso.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import unipegaso.model.Attivita;
import unipegaso.model.SessioneAttivita;
import unipegaso.repository.AttivitaRepository;
import unipegaso.repository.SessioneRepository;

@Service
public class GenerazioneSessioniService {
	private final AttivitaRepository attivitaRepository;
	private final SessioneRepository sessioneRepository;

	public GenerazioneSessioniService(AttivitaRepository attivitaRepository, SessioneRepository sessioneRepository) {
		this.attivitaRepository = attivitaRepository;
		this.sessioneRepository = sessioneRepository;
	}

	@EventListener(ApplicationReadyEvent.class)
	public void allAvvio() {
		generaFinestra();
	}

	@Scheduled(cron = "0 5 0 * * *", zone = "Europe/Rome")
	public void ogniGiorno() {
		generaFinestra();
	}

	@Transactional
	public void generaFinestra() {
		LocalDate oggi = LocalDate.now(java.time.ZoneId.of("Europe/Rome"));
		LocalDateTime adesso = LocalDateTime.now(java.time.ZoneId.of("Europe/Rome"));
		for (Attivita attivita : attivitaRepository.findByAttivaTrue()) {
			if (!configurata(attivita))
				continue;
			for (int giorno = 0; giorno < 30; giorno++) {
				LocalDate data = oggi.plusDays(giorno);
				LocalTime ora = attivita.oraApertura;
				while (!ora.plusMinutes(attivita.durataMinuti).isAfter(attivita.oraChiusura)) {
					LocalDateTime inizio = data.atTime(ora);
					if (inizio.isAfter(adesso) && !sessioneRepository
							.existsByAttivita_IdAttivitaAndDataOraInizio(attivita.idAttivita, inizio)) {
						SessioneAttivita sessione = new SessioneAttivita();
						sessione.attivita = attivita;
						sessione.dataOraInizio = inizio;
						sessione.dataOraFine = inizio.plusMinutes(attivita.durataMinuti);
						sessione.postiMassimi = attivita.postiPerSessione;
						sessione.stato = "PROGRAMMATA";
						sessioneRepository.save(sessione);
					}
					ora = ora.plusMinutes(attivita.durataMinuti);
				}
			}
		}
	}

	private boolean configurata(Attivita a) {
		return a.durataMinuti != null && a.durataMinuti > 0 && a.oraApertura != null && a.oraChiusura != null
				&& a.oraApertura.isBefore(a.oraChiusura) && a.postiPerSessione != null && a.postiPerSessione > 0;
	}
}
