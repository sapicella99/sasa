package unipegaso.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class SessioneAttivita {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	public Long idSessione;
	@ManyToOne(optional = false)
	@JoinColumn(name = "id_attivita")
	public Attivita attivita;
	@Column(nullable = false)
	public LocalDateTime dataOraInizio, dataOraFine;
	@Column(nullable = false)
	public Integer postiMassimi;
	@Column(nullable = false)
	public String stato = "PROGRAMMATA";
}
