package org.opentron.backend.controllers;

import java.util.Set;
import org.opentron.backend.dto.TronNoteRoutingRequest;
import org.opentron.backend.dto.TronNoteRoutingResponse;
import org.opentron.backend.services.TronNoteRoutingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/tronnote")
public class TronNoteRoutingController {
    private static final Set<String> SUPPORTED_ACTIONS = Set.of(
            "summary", "action-items", "tags", "deep-synthesis");
    private static final int MAX_CHARACTER_COUNT = 200_000;
    private static final int MAX_LINE_COUNT = 20_000;

    private final TronNoteRoutingService routingService;

    public TronNoteRoutingController(TronNoteRoutingService routingService) {
        this.routingService = routingService;
    }

    @PostMapping("/route")
    public ResponseEntity<?> route(@RequestBody TronNoteRoutingRequest request) {
        if (request == null
                || request.action() == null
                || !SUPPORTED_ACTIONS.contains(request.action())
                || request.characterCount() < 0
                || request.characterCount() > MAX_CHARACTER_COUNT
                || request.lineCount() < 0
                || request.lineCount() > MAX_LINE_COUNT) {
            return ResponseEntity.badRequest().body("Invalid TronNote routing metadata.");
        }
        TronNoteRoutingResponse response = routingService.advise(request);
        return ResponseEntity.ok(response);
    }
}
