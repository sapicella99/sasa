package unipegaso.repository;

import unipegaso.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LuogoRepository extends JpaRepository<LuogoInteresse, Long> {
	List<LuogoInteresse> findByAttivoTrue();
}
