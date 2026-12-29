package unipegaso.model;

import jakarta.persistence.*;

@Entity
public class ImmagineLuogo {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	public Long idImmagine;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "luogo_id", nullable = false)
	public LuogoInteresse luogo;

	@Column(nullable = false)
	public String percorso;

	public String didascalia;
	public Integer ordine = 0;
}
