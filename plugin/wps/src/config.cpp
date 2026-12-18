#include "config.h"
#include "utils/logger.h"

#include <wups.h>
#include <wups/config/WUPSConfigItemBoolean.h>
#include <wups/config/WUPSConfigItemStub.h>

#include <coreinit/title.h>

bool Config::connect_to_network = false;
bool Config::show_startup_toast = true;

bool Config::connect_to_network_storage = false;
bool Config::show_startup_toast_storage = true;

void Config::Init() {
    WUPSStorageError storageRes = WUPS_OpenStorage();
    if (storageRes != WUPS_STORAGE_ERROR_SUCCESS) {
        DEBUG_FUNCTION_LINE("Failed to open storage %s (%d)", WUPS_GetStorageStatusStr(storageRes), storageRes);
    }
    else {
        // Try to get value from storage
        if ((storageRes = WUPS_GetBool(nullptr, "connect_to_network", &connect_to_network_storage)) == WUPS_STORAGE_ERROR_NOT_FOUND) {
            // Add the value to the storage if it's missing.
            if (WUPS_StoreBool(nullptr, "connect_to_network", connect_to_network) != WUPS_STORAGE_ERROR_SUCCESS) {
                DEBUG_FUNCTION_LINE("Failed to store bool");
            }
        }
        else if (storageRes != WUPS_STORAGE_ERROR_SUCCESS) {
            DEBUG_FUNCTION_LINE("Failed to get bool %s (%d)", WUPS_GetStorageStatusStr(storageRes), storageRes);
        }
        else {
            connect_to_network = connect_to_network_storage;
        }

        if ((storageRes = WUPS_GetBool(nullptr, "show_startup_toast", &show_startup_toast_storage)) == WUPS_STORAGE_ERROR_NOT_FOUND) {
            if (WUPS_StoreBool(nullptr, "show_startup_toast", show_startup_toast) != WUPS_STORAGE_ERROR_SUCCESS) {
                DEBUG_FUNCTION_LINE("Failed to store bool");
            }
        }
        else if (storageRes != WUPS_STORAGE_ERROR_SUCCESS) {
            DEBUG_FUNCTION_LINE("Failed to get bool %s (%d)", WUPS_GetStorageStatusStr(storageRes), storageRes);
        }
        else {
            show_startup_toast = show_startup_toast_storage;
        }

        // Close storage
        if (WUPS_CloseStorage() != WUPS_STORAGE_ERROR_SUCCESS) {
            DEBUG_FUNCTION_LINE("Failed to close storage");
        }
    }
}

static void connect_to_network_changed(ConfigItemBoolean* item, bool new_value) {
    DEBUG_FUNCTION_LINE("New value in connect_to_network_changed: %d", new_value);
    if (new_value != Config::connect_to_network_storage) {
        Config::connect_to_network_storage = new_value;
        WUPS_StoreInt(nullptr, "connect_to_network", Config::connect_to_network_storage);
    }
}

static void show_startup_toast_changed(ConfigItemBoolean* item, bool new_value) {
    DEBUG_FUNCTION_LINE("New value in show_startup_toast_changed: %d", new_value);
    if (new_value != Config::show_startup_toast_storage) {
        Config::show_startup_toast_storage = new_value;
        WUPS_StoreInt(nullptr, "show_startup_toast", Config::show_startup_toast_storage);
    }
}

static bool plugin_running = false;

static bool is_wiiu_menu() {
    return (OSGetTitleID() & 0xFFFFFFFFFFFFF0FFull) == 0x0005001010040000ull; // Mii Maker
}

static void connect_to_network_cb(ConfigItemBoolean* item, bool new_value) {
    // If the plugin is running, pressing this button does nothing
    if (plugin_running) return;

    connect_to_network_changed(item, new_value);
    Config::connect_to_network = new_value;

    Jaytendo_Initialize(Config::connect_to_network, false);
}

WUPS_GET_CONFIG() {
    // We open the storage, so we can persist the configuration the user did.
    if (WUPS_OpenStorage() != WUPS_STORAGE_ERROR_SUCCESS) {
        DEBUG_FUNCTION_LINE("Failed to open storage");
        return 0;
    }

    WUPSConfigHandle config;
    WUPSConfig_CreateHandled(&config, "Jaytendo Network");

    WUPSConfigCategoryHandle patching;
    WUPSConfig_AddCategoryByNameHandled(config, "Patching", &patching);

    WUPSConfigItemStub_AddToCategoryHandled(config, patching, "network_only", "Network target: Jaytendo Network (Wii U only)");
    WUPSConfigItemBoolean_AddToCategoryHandled(config, patching, "connect_to_network", "Connect to Jaytendo Network", Config::connect_to_network, &connect_to_network_cb);
    WUPSConfigItemBoolean_AddToCategoryHandled(config, patching, "show_startup_toast", "Show startup notification", Config::show_startup_toast, &show_startup_toast_changed);

    WUPSConfigCategoryHandle status;
    WUPSConfig_AddCategoryByNameHandled(config, "Status", &status);

    JaytendoStatus jaytendo_status = Jaytendo_GetStatus();

    plugin_running = (jaytendo_status != JAYTENDO_STATUS_UNINITIALIZED);
    if (!plugin_running) {
        WUPSConfigItemStub_AddToCategoryHandled(config, status, "need_menu", "Enable the patch, then restart to view status");
    }
    else {
        WUPSConfigItemStub_AddToCategoryHandled(config, status, "patches", "Jaytendo patch module: Active");

        switch (jaytendo_status) {
            case JAYTENDO_STATUS_UNINITIALIZED:
                WUPSConfigItemStub_AddToCategoryHandled(config, status, "status", "Jaytendo Network: (uninitialized)");
                break;
            case JAYTENDO_STATUS_NINTENDO:
                WUPSConfigItemStub_AddToCategoryHandled(config, status, "status", "Using Nintendo Network (official, Jaytendo disabled)");
                break;
            case JAYTENDO_STATUS_JAYTENDO:
                WUPSConfigItemStub_AddToCategoryHandled(config, status, "status", "Using Jaytendo Network (Wii U)");
                break;
        }

        WUPSConfigItemStub_AddToCategoryHandled(config, status, "restart", "Restart console to apply network changes");
        WUPSConfigItemStub_AddToCategoryHandled(config, status, "scope", "This build connects to Jaytendo only (no Pretendo)");
    }

    return config;
}

WUPS_CONFIG_CLOSED() {
    // Save all changes
    if (WUPS_CloseStorage() != WUPS_STORAGE_ERROR_SUCCESS) {
        DEBUG_FUNCTION_LINE_ERR("Failed to close storage");
    }
}
