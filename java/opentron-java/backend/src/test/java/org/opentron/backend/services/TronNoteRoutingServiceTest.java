package org.opentron.backend.services;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.opentron.backend.dto.TronNoteRoutingRequest;

class TronNoteRoutingServiceTest {
    private final TronNoteRoutingService service = new TronNoteRoutingService();

    @Test
    void prefersOnDeviceForShortNonSensitiveNotes() {
        var result = service.advise(new TronNoteRoutingRequest("summary", 120, 3, false));

        assertEquals("PREFER_ON_DEVICE", result.preference());
    }

    @Test
    void prefersCloudForLongNotesAndCrossNoteSynthesis() {
        var longNote = service.advise(new TronNoteRoutingRequest("summary", 1800, 20, false));
        var synthesis = service.advise(new TronNoteRoutingRequest("deep-synthesis", 120, 3, false));

        assertEquals("PREFER_IN_CLOUD", longNote.preference());
        assertEquals("PREFER_IN_CLOUD", synthesis.preference());
    }

    @Test
    void prefersOnDeviceWhenSensitiveSignalsAreDetected() {
        var result = service.advise(new TronNoteRoutingRequest("summary", 2400, 3, true));

        assertEquals("PREFER_ON_DEVICE", result.preference());
    }
}
