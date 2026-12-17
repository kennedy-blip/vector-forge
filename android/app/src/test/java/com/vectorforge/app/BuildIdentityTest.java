package com.vectorforge.app;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class BuildIdentityTest {
    @Test
    public void applicationIdAndVersionMatchReleaseContract() {
        assertEquals("com.vectorforge.app", BuildConfig.APPLICATION_ID);
        assertEquals(1, BuildConfig.VERSION_CODE);
        assertEquals("1.0.0", BuildConfig.VERSION_NAME);
    }
}
