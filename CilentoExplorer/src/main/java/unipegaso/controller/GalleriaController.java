package unipegaso.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import unipegaso.repository.ImmagineLuogoRepository;

@RestController
@RequestMapping("/api/luoghi")
public class GalleriaController {
	private final ImmagineLuogoRepository immagini;

	public GalleriaController(ImmagineLuogoRepository immagini) {
		this.immagini = immagini;
	}

	public record Foto(Long id, String percorso, String didascalia) {
	}

	@GetMapping("/{id}/immagini")
	public List<Foto> immagini(@PathVariable Long id) {
		return immagini.findByLuogo_IdLuogoOrderByOrdineAscIdImmagineAsc(id).stream()
				.map(i -> new Foto(i.idImmagine, i.percorso, i.didascalia)).toList();
	}
}
