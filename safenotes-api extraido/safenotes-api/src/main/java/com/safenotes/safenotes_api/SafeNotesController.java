package com.safenotes.safenotes_api;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class SafeNotesController {

    private final NotaRepository notaRepository;

    public SafeNotesController(NotaRepository notaRepository) {
        this.notaRepository = notaRepository;
    }

    @GetMapping("/estado")
    public Map<String, String> estado() {
        Map<String, String> respuesta = new HashMap<>();
        respuesta.put("proyecto", "Safe Notes");
        respuesta.put("estado", "API REST activa y persistiendo en MySQL con JPA");
        return respuesta;
    }

    @GetMapping("/notas")
    public List<Nota> listarNotas() {
        return notaRepository.findAll();
    }

    @GetMapping("/notas/{id}")
    public ResponseEntity<Object> obtenerNotaPorId(@PathVariable Long id) {
        return notaRepository.findById(id)
                .<ResponseEntity<Object>>map(ResponseEntity::ok)
                .orElseGet(() -> {
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "No existe una nota con el id " + id);
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
                });
    }

    @PostMapping("/notas")
    public ResponseEntity<Nota> crearNota(@RequestBody Nota body) {
        Nota nueva = new Nota(
                body.getTexto() != null ? body.getTexto() : "",
                body.getCategoria() != null ? body.getCategoria() : "General",
                body.isImportante()
        );
        Nota guardada = notaRepository.save(nueva);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardada);
    }

    @PutMapping("/notas/{id}")
    public ResponseEntity<Object> actualizarNota(@PathVariable Long id, @RequestBody Nota body) {
        return notaRepository.findById(id)
                .<ResponseEntity<Object>>map(existente -> {
                    if (body.getTexto() != null) {
                        existente.setTexto(body.getTexto());
                    }
                    if (body.getCategoria() != null) {
                        existente.setCategoria(body.getCategoria());
                    }
                    existente.setImportante(body.isImportante());
                    Nota actualizada = notaRepository.save(existente);
                    return ResponseEntity.ok(actualizada);
                })
                .orElseGet(() -> {
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "No existe una nota con el id " + id);
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
                });
    }

  @DeleteMapping("/notas/{id}")
    public ResponseEntity<Object> eliminarNota(@PathVariable Long id) {
        if (!notaRepository.existsById(id)) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "No existe una nota con el id " + id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
        notaRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}