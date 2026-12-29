package unipegaso.repository;

import unipegaso.model.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.*;

public interface SessioneRepository extends JpaRepository<SessioneAttivita, Long> {
	List<SessioneAttivita> findByAttivita_IdAttivitaOrderByDataOraInizioAsc(Long idAttivita);

	boolean existsByAttivita_IdAttivitaAndDataOraInizio(Long idAttivita, java.time.LocalDateTime inizio);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select s from SessioneAttivita s where s.idSessione = :id")
	Optional<SessioneAttivita> lockById(@Param("id") Long id);
}
