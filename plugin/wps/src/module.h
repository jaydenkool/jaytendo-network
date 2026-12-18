#pragma once

#include <wups.h>
#include <stdbool.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum JaytendoStatus {
    JAYTENDO_STATUS_UNINITIALIZED = 0,
    JAYTENDO_STATUS_NINTENDO = 1,
    JAYTENDO_STATUS_JAYTENDO = 2,
} JaytendoStatus;

void Jaytendo_Initialize(bool apply_patches, bool show_startup_toast);
void Jaytendo_Finalize(void);
JaytendoStatus Jaytendo_GetStatus(void);
void Jaytendo_SetPluginRunning(void);

WUPS_IMPORT_FUNCTION(void, Jaytendo_Initialize, bool apply_patches, bool show_startup_toast);
WUPS_IMPORT_FUNCTION(void, Jaytendo_Finalize);
WUPS_IMPORT_FUNCTION(JaytendoStatus, Jaytendo_GetStatus);
WUPS_IMPORT_FUNCTION(void, Jaytendo_SetPluginRunning);

#ifdef __cplusplus
}
#endif
