package unipegaso.repository;

import unipegaso.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AttivitaRepository extends JpaRepository<Attivita, Long> {
	List<Attivita> findByAttivaTrue();

	List<Attivita> findByLuogo_IdLuogoAndAttivaTrue(Long idLuogo);
}
