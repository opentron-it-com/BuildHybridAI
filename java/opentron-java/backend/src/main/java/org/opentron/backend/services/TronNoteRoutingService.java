package org.opentron.backend.services;

import org.opentron.backend.dto.TronNoteRoutingRequest;
import org.opentron.backend.dto.TronNoteRoutingResponse;
import org.springframework.stereotype.Service;

@Service
public class TronNoteRoutingService {
    private static final int CLOUD_ESCALATION_CHARACTERS = 1800;

    public TronNoteRoutingResponse advise(TronNoteRoutingRequest request) {
        if ("deep-synthesis".equals(request.action())) {
            return new TronNoteRoutingResponse(
                    "PREFER_IN_CLOUD",
                    "All-notes synthesis benefits from cloud context and reasoning.",
                    "opentron-backend");
        }
        if (request.sensitiveSignalsDetected()) {
            return new TronNoteRoutingResponse(
                    "PREFER_ON_DEVICE",
                    "A sensitive-looking pattern was detected; prefer on-device inference.",
                    "opentron-backend");
        }
        if (request.characterCount() >= CLOUD_ESCALATION_CHARACTERS) {
            return new TronNoteRoutingResponse(
                    "PREFER_IN_CLOUD",
                    "The note exceeds the local-first length threshold.",
                    "opentron-backend");
        }
        return new TronNoteRoutingResponse(
                "PREFER_ON_DEVICE",
                "This note fits the local-first length and task policy.",
                "opentron-backend");
    }
}
