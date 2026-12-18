/*  Jaytendo Network plugin (Aroma WUPS) - based on Inkay structure
    Original Inkay copyright:
    Copyright 2022 Pretendo Network contributors <pretendo.network>
    Copyright 2022 Ash Logan <ash@heyquark.com>
    Copyright 2019 Maschell
    GPLv3
*/

#include <wups.h>

#include <notifications/notifications.h>
#include <utils/logger.h>
#include "config.h"
#include "module.h"

#define JAYTENDO_PLUGIN_VERSION "v0.1.0"

WUPS_PLUGIN_NAME("Inkay-JaytendoNetwork");
WUPS_PLUGIN_DESCRIPTION("Jaytendo Network Patcher (Wii U, Aroma)");
WUPS_PLUGIN_VERSION(JAYTENDO_PLUGIN_VERSION);
WUPS_PLUGIN_AUTHOR("Jaytendo Network contributors");
WUPS_PLUGIN_LICENSE("GPLv3");

WUPS_USE_STORAGE("inkay_jaytendo");

INITIALIZE_PLUGIN() {
    WHBLogCafeInit();

    Config::Init();

    if (NotificationModule_InitLibrary() != NOTIFICATION_MODULE_RESULT_SUCCESS) {
        DEBUG_FUNCTION_LINE("NotificationModule_InitLibrary failed");
    }

    Jaytendo_Initialize(Config::connect_to_network, Config::show_startup_toast);
}

DEINITIALIZE_PLUGIN() {
    Jaytendo_Finalize();
    NotificationModule_DeInitLibrary();
    WHBLogCafeDeinit();
}

ON_APPLICATION_START() {
    Jaytendo_SetPluginRunning();
}

ON_APPLICATION_ENDS() {
}
