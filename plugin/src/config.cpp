#include "config.h"
#include "utils/logger.h"

#include <wums.h>

#include <coreinit/title.h>
#include <sysapp/launch.h>

#include <string>
#include <cstring>

bool Config::connect_to_network = false;
bool Config::need_relaunch = false;
bool Config::show_startup_toast = true;
bool Config::unregister_task_item_pressed = false;

bool Config::is_wiiu_menu = false;

bool Config::connect_to_network_storage = false;
bool Config::show_startup_toast_storage = true;

bool Config::plugin_is_loaded = false;
bool Config::initialized = false;
bool Config::shown_warning = false;
bool Config::block_initialize = false;

// Jaytendo-only defaults.
// For server testing, change ONLY the domain below to your Jaytendo test domain.
// Do NOT point this to Pretendo.
std::string Config::network_selection = "jaytendo";
std::string Config::network_domain = "jaytendo.network"; // TODO: set real Jaytendo domain when ready
std::string Config::network_service_name = "Jaytendo Network";

static std::string to_lower_ascii(std::string s) {
    for (char &c : s) {
        if (c >= 'A' && c <= 'Z') c = (char)(c - 'A' + 'a');
    }
    return s;
}

void Config::Init() {
    // Best-effort defaults. Real WUPS storage/config UI is handled by the .wps plugin.
    // This module can be extended later to read shared config from storage.
    Config::is_wiiu_menu = (OSGetTitleID() & 0xFFFFFFFFFFFFF0FFull) == 0x0005001010040000ull; // Mii Maker
    resolveNetworkSelection();
}

void resolveNetworkSelection() {
    // Jaytendo-only build: always connect to Jaytendo Network (Wii U), never Pretendo/custom networks.
    Config::network_selection = "jaytendo";

    // Server-testing note:
    // Keep this Jaytendo-only. If you need a test environment, use a Jaytendo-owned test domain here.
    Config::network_domain = "jaytendo.network"; // TODO: confirm real Jaytendo domain when ready
    Config::network_service_name = "Jaytendo Network";
}

std::string getNetworkSelection() { return Config::network_selection; }
std::string getNetworkDomain() { return Config::network_domain; }
std::string getNetworkServiceName() { return Config::network_service_name; }

static void connect_to_network_changed(bool new_value) {
    if (new_value != Config::connect_to_network_storage) {
        Config::connect_to_network_storage = new_value;
    }
}

static void show_startup_toast_changed(bool new_value) {
    if (new_value != Config::show_startup_toast_storage) {
        Config::show_startup_toast_storage = new_value;
    }
}

bool needsRelaunch() { return Config::need_relaunch; }
bool networkSelectionChanged() { return false; }
void printPatches() {}
bool skipPatches() { return false; }

std::string getConsoleRegion() { return "UNK"; }
void getCountryFromConfig() {}
void migrateOldConfig() {}
void handleConfigMenu() {}
void renderConfigMenu() {}
void deinitConfigMenu() {}
int32_t unregisterTask() { return 0; }
bool deleteXmlSubtask(char* taskPath, int32_t taskPathLen, char* subtaskName) { (void)taskPath; (void)taskPathLen; (void)subtaskName; return false; }
void getBootLogoTex() {}
