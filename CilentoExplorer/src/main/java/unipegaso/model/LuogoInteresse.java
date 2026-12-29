package unipegaso.model;

import jakarta.persistence.*;

@Entity
public class LuogoInteresse {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	public Long idLuogo;
	@Column(nullable = false)
	public String nome;
	@Column(columnDefinition = "TEXT")
	public String descrizione;
	public String localita, indirizzo, immagine, categoria;
	public Double latitudine, longitudine;
	@Column(columnDefinition = "TEXT")
	public String storia;
	@Column(columnDefinition = "TEXT")
	public String cosaVedere;
	@Column(columnDefinition = "TEXT")
	public String comeArrivare;
	@Column(columnDefinition = "TEXT")
	public String informazioniVisita;
	public String sitoWeb;
	public String durataConsigliata;
	public boolean attivo = true;
}
