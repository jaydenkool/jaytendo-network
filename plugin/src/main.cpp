/*  Jaytendo Network Wii U module (Aroma WUMS) - Inkay-style structure
    Original Inkay copyright:
    Copyright 2022 Pretendo Network contributors <pretendo.network>
    Copyright 2022 Ash Logan <ash@heyquark.com>
    Copyright 2019 Maschell
    GPLv3
*/

#include "iosu_url_patches.h"
#include "config.h"
#include "utils/logger.h"

#include <wums.h>

#include <coreinit/dynload.h>
#include <coreinit/mcp.h>

#include <notifications/notifications.h>

#include <string>
#include <cstring>
#include <cstdint>

#include <mocha/mocha.h>
#include <function_patcher/function_patching.h>

#define JAYTENDO_MODULE_VERSION "v0.1.1"

WUMS_MODULE_EXPORT_NAME("inkay-jaytendo");
WUMS_MODULE_DESCRIPTION("Jaytendo Network Patcher (Wii U, Jaytendo-only)");
WUMS_MODULE_VERSION(JAYTENDO_MODULE_VERSION);
WUMS_MODULE_AUTHOR("Jaytendo Network contributors");
WUMS_MODULE_LICENSE("GPLv3");

WUMS_DEPENDS_ON(homebrew_functionpatcher);
WUMS_DEPENDS_ON(homebrew_kernel);
WUMS_DEPENDS_ON(homebrew_notifications);

WUMS_USE_WUT_DEVOPTAB();

static void ShowNotification(const char *message) {
    if (!message) return;
    // Simple info notification (best effort)
    NotificationModule_AddInfoNotification(message);
}

static void write_string(uint32_t addr, const char *str) {
    int len = strlen(str) + 1;
    int remaining = len % 4;
    int num = len - remaining;

    for (int i = 0; i < (num / 4); i++) {
        Mocha_IOSUKernelWrite32(addr + i * 4, *(uint32_t * )(str + i * 4));
    }

    if (remaining > 0) {
        uint8_t buf[4];
        Mocha_IOSUKernelRead32(addr + num, (uint32_t * ) & buf);

        for (int i = 0; i < remaining; i++) {
            buf[i] = *(str + num + i);
        }

        Mocha_IOSUKernelWrite32(addr + num, *(uint32_t * ) & buf);
    }
}

static bool is555(MCPSystemVersion version) {
    return (version.major == 5) && (version.minor == 5) && (version.patch >= 5);
}

static std::string replace_nintendo_net(const char* original, const std::string& new_domain) {
    std::string s = original ? original : "";
    // If the URL already contains the target domain we leave it alone.
    if (!new_domain.empty() && s.find(new_domain) != std::string::npos) return s;
    const std::string needle = "nintendo.net";
    size_t pos = s.find(needle);
    if (pos == std::string::npos) return s;
    s.replace(pos, needle.size(), new_domain);
    return s;
}

static const char *get_nintendo_network_message() {
    return "Using Nintendo Network";
}

static std::string build_jaytendo_message() {
    return "Using " + getNetworkServiceName() + " (" + getNetworkDomain() + ")";
}

static void Jaytendo_SetPluginRunning() {
    Config::plugin_is_loaded = true;
}

typedef enum JaytendoStatus {
    JAYTENDO_STATUS_UNINITIALIZED = 0,
    JAYTENDO_STATUS_NINTENDO = 1,
    JAYTENDO_STATUS_JAYTENDO = 2,
} JaytendoStatus;

static JaytendoStatus Jaytendo_GetStatus() {
    if (!Config::initialized)
        return JAYTENDO_STATUS_UNINITIALIZED;

    if (Config::connect_to_network) {
        return JAYTENDO_STATUS_JAYTENDO;
    } else {
        return JAYTENDO_STATUS_NINTENDO;
    }
}

static void Jaytendo_Finalize() {
    // This scaffold does not install live function patches yet (only IOSU URL patches on init path).
    // Keep finalize hook for WPS compatibility.
}

static void Jaytendo_Initialize(bool apply_patches, bool show_startup_toast) {
    if (Config::initialized)
        return;

    Config::show_startup_toast = show_startup_toast;
    Config::Init();
    resolveNetworkSelection();

    if (Config::block_initialize) {
        ShowNotification("Cannot load Jaytendo patch while the system is running. Please restart the console");
        return;
    }

    // If enabled, apply IOSU URL patches (Inkay-style)
    if (apply_patches) {
        Config::connect_to_network = true;

        MCPSystemVersion os_version = { .major = 5, .minor = 5, .patch = 5, .region = 'U' };
        // NOTE: Real implementation should read actual console OS version.
        if (is555(os_version)) {
            Mocha_IOSUKernelWrite32(0xE1019F78, 0xE3A00001); // mov r0, #1
        } else {
            Mocha_IOSUKernelWrite32(0xE1019E84, 0xE3A00001); // mov r0, #1
        }

        for (const auto &patch : url_patches) {
            std::string replacement = replace_nintendo_net(patch.url, getNetworkDomain());
            char buf[80] = {0};
            strncpy(buf, replacement.c_str(), sizeof(buf) - 1);
            write_string(patch.address, buf);
        }

        // IOS-NIM-BOSS GlobalPolicyList->state: poking this forces a refresh after we changed the url
        Mocha_IOSUKernelWrite32(0xE24B3D90, 4);

        DEBUG_FUNCTION_LINE_VERBOSE("Jaytendo URL and NoSSL patches applied (Jaytendo-only). Domain: %s", getNetworkDomain().c_str());

        if (Config::show_startup_toast) {
            ShowNotification(build_jaytendo_message().c_str());
        }
        Config::initialized = true;
    } else {
        DEBUG_FUNCTION_LINE_VERBOSE("Jaytendo URL and NoSSL patches skipped.");

        if (Config::show_startup_toast) {
            ShowNotification(get_nintendo_network_message());
        }
        Config::initialized = true;
        return;
    }
}

WUMS_INITIALIZE() {
    WHBLogCafeInit();
    WHBLogUdpInit();

    if (const auto res = Mocha_InitLibrary(); res != MOCHA_RESULT_SUCCESS) {
        DEBUG_FUNCTION_LINE("Mocha init failed with code %d!", res);
        return;
    }

    if (NotificationModule_InitLibrary() != NOTIFICATION_MODULE_RESULT_SUCCESS) {
        DEBUG_FUNCTION_LINE("NotificationModule_InitLibrary failed");
    }

    if (FunctionPatcher_InitLibrary() != FUNCTION_PATCHER_RESULT_SUCCESS) {
        DEBUG_FUNCTION_LINE("FunctionPatcher_InitLibrary failed");
    }
}

WUMS_DEINITIALIZE() {
    Mocha_DeInitLibrary();
    NotificationModule_DeInitLibrary();
    FunctionPatcher_DeInitLibrary();

    WHBLogCafeDeinit();
    WHBLogUdpDeinit();
}

WUMS_APPLICATION_STARTS() {
    DEBUG_FUNCTION_LINE_VERBOSE("inkay-Jaytendonetwork " JAYTENDO_MODULE_VERSION " starting up...");
    Config::plugin_is_loaded = false;
}

WUMS_ALL_APPLICATION_STARTS_DONE() {
    // In this scaffold we do not install per-app game patches yet.
    // The module still exports initialization for the WPS plugin.

    if (Config::initialized && !Config::plugin_is_loaded) {
        DEBUG_FUNCTION_LINE("Jaytendo module is running but the plugin got unloaded");
        if (!Config::block_initialize) {
            ShowNotification("Jaytendo module is still running. Please restart the console");
        }
        Config::shown_warning = true;
    } else if (!Config::initialized && !Config::shown_warning) {
        DEBUG_FUNCTION_LINE("Jaytendo module not initialized");
        ShowNotification("Jaytendo module was not initialized. Ensure the Jaytendo plugin is loaded");
        Config::shown_warning = true;
    }
    if (!Config::initialized) {
        Config::block_initialize = true;
    }
}

WUMS_APPLICATION_ENDS() {
}

WUMS_EXPORT_FUNCTION(Jaytendo_Initialize);
WUMS_EXPORT_FUNCTION(Jaytendo_GetStatus);
WUMS_EXPORT_FUNCTION(Jaytendo_SetPluginRunning);
WUMS_EXPORT_FUNCTION(Jaytendo_Finalize);
