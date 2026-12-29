package unipegaso.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalTime;

@Entity
public class Attivita {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	public Long idAttivita;
	@Column(nullable = false)
	public String titolo;
	@Column(columnDefinition = "TEXT")
	public String descrizione;
	public Integer durataMinuti;
	public String livelloDifficolta;
	@Column(precision = 10, scale = 2)
	public BigDecimal prezzoPersona;
	@ManyToOne(optional = false)
	@JoinColumn(name = "id_luogo")
	public LuogoInteresse luogo;
	@Column(name = "ora_apertura")
	public LocalTime oraApertura;
	@Column(name = "ora_chiusura")
	public LocalTime oraChiusura;
	@Column(name = "posti_per_sessione")
	public Integer postiPerSessione;
	public boolean attiva = true;
}
