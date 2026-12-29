package unipegaso.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Prenotazione {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	public Long idPrenotazione;
	@Column(nullable = false, unique = true)
	public String codicePrenotazione;
	@Column(nullable = false)
	public LocalDateTime dataPrenotazione;
	@Column(nullable = false)
	public Integer numeroPartecipanti;
	@Column(nullable = false)
	public String statoPrenotazione = "CONFERMATA";
	@ManyToOne(optional = false)
	@JoinColumn(name = "id_partecipante")
	public Partecipante partecipante;
	@ManyToOne(optional = false)
	@JoinColumn(name = "id_sessione")
	public SessioneAttivita sessione;
}
