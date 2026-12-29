package unipegaso.dto;

public record NuovaPrenotazione(Long idSessione, Integer numeroPartecipanti, String nome, String cognome, String email,
		String telefono) {
}
