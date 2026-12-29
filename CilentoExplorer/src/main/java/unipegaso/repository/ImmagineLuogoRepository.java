package unipegaso.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import unipegaso.model.ImmagineLuogo;

public interface ImmagineLuogoRepository extends JpaRepository<ImmagineLuogo, Long> {
	List<ImmagineLuogo> findByLuogo_IdLuogoOrderByOrdineAscIdImmagineAsc(Long idLuogo);
}
