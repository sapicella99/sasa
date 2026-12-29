package unipegaso.repository;

import unipegaso.model.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface PrenotazioneRepository extends JpaRepository<Prenotazione, Long> {
	Optional<Prenotazione> findByCodicePrenotazione(String codice);

	@Query("select coalesce(sum(p.numeroPartecipanti),0) from Prenotazione p where p.sessione.idSessione=:id and p.statoPrenotazione <> 'ANNULLATA'")
	Long postiOccupati(@Param("id") Long id);
}
