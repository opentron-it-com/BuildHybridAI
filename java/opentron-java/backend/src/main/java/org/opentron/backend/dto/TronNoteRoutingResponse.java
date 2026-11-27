package org.opentron.backend.dto;

public record TronNoteRoutingResponse(
        String preference,
        String reason,
        String advisor
) {}
