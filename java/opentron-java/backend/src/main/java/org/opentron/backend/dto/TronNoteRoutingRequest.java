package org.opentron.backend.dto;

public record TronNoteRoutingRequest(
        String action,
        int characterCount,
        int lineCount,
        boolean sensitiveSignalsDetected
) {}
