package unipegaso.model;

import jakarta.persistence.*;

@Entity
public class Partecipante {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	public Long idPartecipante;
	@Column(nullable = false)
	public String nome, cognome, email;
	public String telefono;
}
