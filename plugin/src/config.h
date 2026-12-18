#pragma once

#include <string>

class Config {
public:
    static void Init();

    // wups config items
    static bool connect_to_network;
    static bool need_relaunch;
    static bool show_startup_toast;
    static bool unregister_task_item_pressed;

    // private stuff
    static bool is_wiiu_menu;

    // private storage
    static bool connect_to_network_storage;
    static bool show_startup_toast_storage;

    // tells the wups plugin whether to disable the config items
    static bool plugin_is_loaded;
    static bool initialized;
    static bool shown_warning;
    static bool block_initialize;

    // Jaytendo-specific
    static std::string network_selection;      // "jaytendo" or a custom domain/env name
    static std::string network_domain;         // resolved domain used in URL replacement
    static std::string network_service_name;   // display name
};

void handleConfigMenu();
void renderConfigMenu();
void deinitConfigMenu();
int32_t unregisterTask();
bool deleteXmlSubtask(char* taskPath, int32_t taskPathLen, char* subtaskName);
void migrateOldConfig();
void getBootLogoTex();
static void connect_to_network_changed(bool new_value);
static void show_startup_toast_changed(bool new_value);
bool needsRelaunch();
bool networkSelectionChanged();
void printPatches();
bool skipPatches();
std::string getConsoleRegion();
void getCountryFromConfig();
std::string getNetworkSelection();
std::string getNetworkDomain();
std::string getNetworkServiceName();
void resolveNetworkSelection();
